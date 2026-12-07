from pathlib import Path
import re


def collect_strings(output_name="strings.txt", folder_path=Path(__file__).parent):
	output_path = folder_path / output_name
	pattern = re.compile(r'''(["'])((?:\\.|(?!\1).)*)\1''', re.DOTALL)
	strings = []

	for path in folder_path.iterdir():
		if not path.is_file() or path.suffix.lower() != ".snbt" or path == output_path:
			continue
		try:
			content = path.read_text(encoding="utf-8")
		except (OSError, UnicodeError):
			continue
		strings.extend(match.group(2).replace("\r", r"\r").replace("\n", r"\n")
					   for match in pattern.finditer(content))

	output_path.write_text("\n".join(strings), encoding="utf-8")


if __name__ == "__main__":
	collect_strings()
