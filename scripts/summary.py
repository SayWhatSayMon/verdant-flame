from pathlib import Path
import re
import subprocess


def collect_quest_strings(output_name="strings.txt", folder_path=Path(__file__).parent):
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


def create_pack_summary(output_name="pack_summary.txt"):
	"""Reads all files in kubejs/ and config/ftbquests/ to summarize them in a pdf.
	Creates a .md file with structure of the project, filenames and complete contents to use as input for a LLM.
	Exports a .pdf from that .md file."""
	project_path = Path(__file__).resolve().parent.parent
	output_path = Path(output_name)
	if not output_path.is_absolute():
		output_path = project_path / output_path
	markdown_path = output_path.with_suffix(".md")
	pdf_path = output_path.with_suffix(".pdf")

	targets = (project_path / "kubejs", project_path / "config" / "ftbquests")
	sections = []
	for directory in targets:
		if not directory.is_dir():
			continue
		sections.append(f"# {directory.relative_to(project_path).as_posix()}\n")
		for path in sorted(directory.rglob("*")):
			if not path.is_file():
				continue
			relative_path = path.relative_to(project_path).as_posix()
			try:
				content = path.read_text(encoding="utf-8")
			except (OSError, UnicodeError):
				content = "[Unable to read file as UTF-8.]"
			language = path.suffix.lstrip(".")
			sections.append(f"## `{relative_path}`\n\n```{language}\n{content.rstrip()}\n```\n")

	markdown = "\n".join(sections) if sections else "# Pack summary\n\nNo matching directories found.\n"
	markdown_path.parent.mkdir(parents=True, exist_ok=True)
	markdown_path.write_text(markdown, encoding="utf-8")

	subprocess.run(
		["pandoc", str(markdown_path), "--output", str(pdf_path)],
		check=True,
	)


if __name__ == "__main__":
	create_pack_summary()
