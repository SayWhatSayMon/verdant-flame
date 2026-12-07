from pathlib import Path


def create_modlist(folder=None, output_file=None):
	"""Write the names of all JAR files in a folder to a text file.

	JAR filenames are written unchanged, so any version in the filename is
	included in the mod list.
	"""
	folder = Path(folder) if folder is not None else Path(__file__).parent
	output_file = Path(output_file) if output_file is not None else folder / "modlist.txt"

	mods = sorted(
		(path.name for path in folder.iterdir()
		 if path.is_file() and path.suffix.lower() == ".jar"),
		key=str.casefold,
	)
	output_file.write_text("\n".join(mods) + ("\n" if mods else ""), encoding="utf-8")
	return output_file


if __name__ == "__main__":
	create_modlist(folder="mods")
