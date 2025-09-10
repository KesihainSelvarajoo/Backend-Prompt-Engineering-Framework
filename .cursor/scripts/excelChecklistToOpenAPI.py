
import argparse
import os
import json
from typing import Dict, Any, List, Optional, Tuple
import pandas as pd

try:
    import yaml  # type: ignore
    HAVE_YAML = True
except Exception:
    HAVE_YAML = False

TYPE_MAP = {
    "string": "string",
    "number": "number",
    "integer": "integer",
    "int": "integer",
    "float": "number",
    "double": "number",
    "boolean": "boolean",
    "bool": "boolean",
    "object": "object",
    "array": "array",
    "json": "object"
}

SECTION_TOKENS = {
    "request": "Request",
    "http_header": "HTTP Header",
    "http_body": "HTTP Body",
    "response": "Response"
}

def normalize(s: Any) -> str:
    if pd.isna(s):
        return ""
    return str(s).strip()

def detect_method_url(df: pd.DataFrame) -> Tuple[str, str]:
    method, url = "", ""
    for i in range(min(30, len(df))):
        k = normalize(df.iat[i, 0] if 0 < df.shape[1] else "")
        v = normalize(df.iat[i, 1] if 1 < df.shape[1] else "")
        if k.lower() == "method":
            method = v.upper()
        if k.lower() == "url":
            url = v
    return method, url

def find_row_contains(df: pd.DataFrame, start_row: int, key: str) -> int:
    key_l = key.lower()
    for i in range(start_row, len(df)):
        r0 = normalize(df.iat[i, 0] if 0 < df.shape[1] else "")
        r1 = normalize(df.iat[i, 1] if 1 < df.shape[1] else "")
        if key_l in r0.lower() or key_l in r1.lower():
            return i
    return -1

def is_table_header(row_values: List[str]) -> bool:
    headers = [normalize(x) for x in row_values]
    headers_l = [h.lower() for h in headers]
    return ("name" in headers_l) and ("type" in headers_l)

def collect_table(df: pd.DataFrame, header_row: int) -> Tuple[List[str], List[List[Any]], int]:
    headers = [normalize(x) for x in df.iloc[header_row].tolist()]
    rows = []
    i = header_row + 1
    while i < len(df):
        vals = [df.iat[i, j] if j < df.shape[1] else None for j in range(df.shape[1])]
        if all(pd.isna(v) or str(v).strip() == "" for v in vals):
            break
        head0 = normalize(vals[0])
        head1 = normalize(vals[1]) if len(vals) > 1 else ""
        if head0 in ["Request", "HTTP Header", "HTTP Body", "Response"] or head1 in ["Request", "HTTP Header", "HTTP Body", "Response"]:
            break
        rows.append([normalize(v) for v in vals])
        i += 1
    return headers, rows, i - 1

def find_next_table(df: pd.DataFrame, start_row: int) -> Tuple[Optional[int], Optional[List[str]]]:
    for i in range(start_row, len(df)):
        row_vals = df.iloc[i].tolist()
        if is_table_header(row_vals):
            headers = [normalize(x) for x in row_vals]
            return i, headers
    return None, None

def to_json_schema_from_table(headers: List[str], rows: List[List[Any]]) -> Dict[str, Any]:
    col_index = {h.lower(): idx for idx, h in enumerate(headers)}
    props: Dict[str, Any] = {}
    required: List[str] = []
    for r in rows:
        name = normalize(r[col_index.get("name", 0)]) if len(r) > 0 else ""
        type_raw = normalize(r[col_index.get("type", 1)]) if len(r) > 1 else "string"
        desc = normalize(r[col_index.get("description", 3)]) if len(r) > 3 else ""
        mo = normalize(r[col_index.get("m/o", 5)]) if len(r) > 5 else ""
        if not name:
            continue
        jt = TYPE_MAP.get(type_raw.lower(), "string")
        props[name] = {"type": jt}
        if desc:
            props[name]["description"] = desc
        if mo.upper() == "M":
            required.append(name)
    schema: Dict[str, Any] = {"type": "object", "properties": props}
    if required:
        schema["required"] = required
    return schema

def table_to_parameters(headers: List[str], rows: List[List[Any]], location_fallback: str = "header") -> List[Dict[str, Any]]:
    col_index = {h.lower(): idx for idx, h in enumerate(headers)}
    out: List[Dict[str, Any]] = []
    for r in rows:
        name = normalize(r[col_index.get("name", 0)]) if len(r) > 0 else ""
        type_raw = normalize(r[col_index.get("type", 1)]) if len(r) > 1 else "string"
        desc = normalize(r[col_index.get("description", 3)]) if len(r) > 3 else ""
        mo = normalize(r[col_index.get("m/o", 5)]) if len(r) > 5 else ""
        loc = normalize(r[col_index.get("location", 4)]) if len(r) > 4 else location_fallback
        if not name:
            continue
        param_in = "header"
        if loc.lower() in ["header", "http header", "http-header"]:
            param_in = "header"
        elif loc.lower() in ["query", "http query", "querystring"]:
            param_in = "query"
        elif loc.lower() in ["path", "uri"]:
            param_in = "path"
        jt = TYPE_MAP.get(type_raw.lower(), "string")
        param = {
            "name": name,
            "in": param_in,
            "required": (mo.upper() == "M"),
            "schema": {"type": jt}
        }
        if desc:
            param["description"] = desc
        out.append(param)
    return out

def parse_api_sheet(df: pd.DataFrame, sheet_name: str) -> Dict[str, Any]:
    method, url = detect_method_url(df)
    if not method or not url:
        raise ValueError("Could not detect Method/URL in sheet")
    # HTTP Header
    start_req_header = find_row_contains(df, 0, "HTTP Header")
    headers_params: List[Dict[str, Any]] = []
    if start_req_header != -1:
        header_row_idx, headers = find_next_table(df, start_req_header)
        if header_row_idx is not None and headers:
            hdr_headers, hdr_rows, _ = collect_table(df, header_row_idx)
            headers_params = table_to_parameters(hdr_headers, hdr_rows, "header")
    # HTTP Body
    start_req_body = find_row_contains(df, 0, "HTTP Body")
    request_schema = None
    if start_req_body != -1:
        body_header_idx, body_headers = find_next_table(df, start_req_body)
        if body_header_idx is not None and body_headers:
            b_headers, b_rows, _ = collect_table(df, body_header_idx)
            if b_rows:
                request_schema = to_json_schema_from_table(b_headers, b_rows)
    # Responses (best-effort; if absent, add generic 200)
    responses: Dict[str, Any] = {}
    resp_start = find_row_contains(df, 0, "Response")
    if resp_start != -1:
        i = resp_start
        scanned = 0
        while i < len(df) and scanned < 15:
            header_idx, hdr = find_next_table(df, i + 1)
            if header_idx is None:
                break
            code = None
            for look in range(header_idx - 2, header_idx + 1):
                if 0 <= look < len(df):
                    vals = [normalize(x) for x in df.iloc[look].tolist()]
                    for v in vals:
                        if v.isdigit() and len(v) == 3:
                            code = v
                            break
                if code:
                    break
            hdr_headers, hdr_rows, last = collect_table(df, header_idx)
            if hdr_rows:
                schema = to_json_schema_from_table(hdr_headers, hdr_rows)
                responses[code or "200"] = {
                    "description": "Generated from checklist",
                    "content": {
                        "application/json": {
                            "schema": schema
                        }
                    }
                }
            i = last + 1
            scanned += 1
    if not responses:
        responses = {"200": {"description": "OK"}}
    operation: Dict[str, Any] = {
        "summary": sheet_name,
        "tags": [sheet_name],
        "operationId": f"{sheet_name}_{method.lower()}",
        "parameters": headers_params,
        "responses": responses
    }
    if request_schema:
        operation["requestBody"] = {
            "required": True if request_schema.get("required") else False,
            "content": {"application/json": {"schema": request_schema}}
        }
    return {"method": method.lower(), "url": url, "operation": operation}

def build_openapi_from_workbook(xlsx_path: str) -> Dict[str, Any]:
    xls = pd.ExcelFile(xlsx_path)
    sheets = xls.sheet_names
    paths: Dict[str, Any] = {}
    for sheet in sheets[1:]:  # skip first sheet (summary)
        df = pd.read_excel(xlsx_path, sheet_name=sheet, header=None)
        try:
            parsed = parse_api_sheet(df, sheet)
        except Exception:
            continue
        method = parsed["method"]
        url = parsed["url"]
        op = parsed["operation"]
        if url not in paths:
            paths[url] = {}
        paths[url][method] = op
    return {
        "openapi": "3.0.3",
        "info": {"title": "MDIP APIs (from Excel Checklist)", "version": "1.0.0"},
        "paths": paths,
        "components": {"schemas": {}, "securitySchemes": {}}
    }

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--outdir", required=True)
    args = parser.parse_args()
    os.makedirs(args.outdir, exist_ok=True)
    openapi = build_openapi_from_workbook(args.input)
    json_path = os.path.join(args.outdir, "openapi.json")
    with open(json_path, "w") as f:
        json.dump(openapi, f, indent=2)
    yaml_path = os.path.join(args.outdir, "openapi.yaml")
    if HAVE_YAML:
        with open(yaml_path, "w") as f:
            yaml.safe_dump(openapi, f, sort_keys=False)
    else:
        with open(yaml_path, "w") as f:
            json.dump(openapi, f, indent=2)
    print("Wrote:", json_path)
    print("Wrote:", yaml_path)

if __name__ == "__main__":
    main()
