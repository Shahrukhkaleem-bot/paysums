"""Pack dist/ for cPanel with normal Linux permissions: python pack.py"""
import pathlib, zipfile
d = pathlib.Path('dist')
with zipfile.ZipFile('paysums-upload.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted(d.rglob('*')):
        if f.is_file() and f.name != '_headers':
            i = zipfile.ZipInfo.from_file(f, f.relative_to(d).as_posix())
            i.create_system, i.external_attr, i.compress_type = 3, 0o100644 << 16, zipfile.ZIP_DEFLATED
            z.writestr(i, f.read_bytes())
    print(len(z.namelist()), 'files packed')
