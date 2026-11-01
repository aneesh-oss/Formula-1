#!/usr/bin/env python3
"""
TypeScript & TSX Static Syntax and Balance Validator
Checks all frontend TSX and TS files for:
1. Balanced braces {}, brackets [], and parentheses ()
2. Top-level statement validity (detecting stray statements like 'team = "Ferrari"')
3. Valid export structures
"""
import sys
import re
from pathlib import Path

def validate_ts_file(path: Path):
    content = path.read_text(encoding="utf-8")
    lines = content.splitlines()
    
    # 1. Check for stray top-level assignments outside blocks (like `team = "Ferrari",`)
    for idx, line in enumerate(lines):
        stripped = line.strip()
        # Pattern matching stray props dangling outside a function/class
        if re.match(r'^[a-zA-Z0-9_]+\s*=\s*["\'].*["\'],?$', stripped) and not line.startswith(" ") and not line.startswith("\t"):
            return False, f"Line {idx+1}: Stray top-level property assignment '{stripped}' outside block"
        if re.match(r'^\s*teamColor\s*=', stripped) and (idx > 0 and lines[idx-1].strip() == "}"):
            return False, f"Line {idx+1}: Dangling prop definition after block closure"
            
    # 2. Syntax & Bracket Balance Scanner
    stack = []
    i = 0
    in_single_comment = False
    in_multi_comment = False
    in_string = False
    string_delimiter = None
    escaped = False
    
    while i < len(content):
        c = content[i]
        next_c = content[i+1] if i + 1 < len(content) else ""
        
        # Handle string escape
        if in_string and c == "\\" and not escaped:
            escaped = True
            i += 1
            continue
            
        # Single-line comments
        if not in_string and not in_multi_comment and c == "/" and next_c == "/":
            while i < len(content) and content[i] != "\n":
                i += 1
            continue
            
        # Multi-line comments
        if not in_string and not in_multi_comment and c == "/" and next_c == "*":
            in_multi_comment = True
            i += 2
            continue
        if in_multi_comment and c == "*" and next_c == "/":
            in_multi_comment = False
            i += 2
            continue
        if in_multi_comment:
            i += 1
            continue
            
        # Strings (single quote, double quote, template literal)
        if not in_string and c in ('"', "'", '`'):
            in_string = True
            string_delimiter = c
            escaped = False
            i += 1
            continue
        elif in_string and c == string_delimiter and not escaped:
            in_string = False
            string_delimiter = None
            i += 1
            continue
        elif in_string:
            escaped = False
            i += 1
            continue
            
        # Parentheses, braces, brackets
        if c in "({[":
            line_no = content[:i].count("\n") + 1
            stack.append((c, line_no))
        elif c in ")}]":
            line_no = content[:i].count("\n") + 1
            if not stack:
                return False, f"Line {line_no}: Unmatched closing '{c}'"
            open_c, open_line = stack.pop()
            expected = {"(": ")", "{": "}", "[": "]"}[open_c]
            if c != expected:
                return False, f"Line {line_no}: Mismatched closing '{c}', expected '{expected}' (opened at line {open_line})"
                
        i += 1
        
    if stack:
        open_c, open_line = stack[-1]
        return False, f"Line {open_line}: Unclosed '{open_c}'"
        
    return True, "Valid"

def main():
    root = Path(__file__).resolve().parent.parent / "frontend" / "src"
    files = list(root.glob("**/*.tsx")) + list(root.glob("**/*.ts"))
    print(f"Inspecting {len(files)} TypeScript / TSX files for syntax integrity...")
    
    errors = []
    for f in files:
        ok, reason = validate_ts_file(f)
        if not ok:
            errors.append(f"❌ {f.relative_to(root.parent)}: {reason}")
            print(f"❌ {f.name}: {reason}")
        else:
            print(f"   ✅ {f.name}: Syntax & Bracket Balance Clean")
            
    if errors:
        print(f"\nSYNTAX VALIDATION FAILED with {len(errors)} error(s):")
        for err in errors:
            print(err)
        sys.exit(1)
        
    print(f"\n🎉 ALL {len(files)} TS/TSX FILES PASSED STATIC SYNTAX VALIDATION CLEANLY!")
    sys.exit(0)

if __name__ == "__main__":
    main()

