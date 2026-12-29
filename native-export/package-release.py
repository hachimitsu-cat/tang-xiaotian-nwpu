"""Curated, reproducible archives without local profiles, caches, or keys."""
from pathlib import Path
from zipfile import ZipFile,ZIP_STORED,ZIP_DEFLATED
import hashlib,json,sys,os,re
base=Path(__file__).resolve().parents[1]
os.chdir(base)
title='唐小天漫游西工大'
share=Path(title+'-转发包')
results=Path('原生版测试/2.2.0')
results.mkdir(parents=True,exist_ok=True)
def hashf(p):
    with open(p,'rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def pack(output,files):
    out=Path(output)
    tmp=out.with_suffix('.working')
    names=set()
    with ZipFile(tmp,'w',compression=ZIP_DEFLATED,compresslevel=6) as z:
        for f,name in files:
            assert f.exists(),f
            assert not f.is_symlink() and f.is_file()
            assert not any(x in str(name).lower() for x in ['.p12','.jks','.keystore','.pem','.secret','export_credentials','/profile/','/vendor/','/native-tools/','/node_modules/','/.godot/']),name
            assert name not in names and '..' not in Path(name).parts
            names.add(name)
            store=f.suffix.lower() in ['.png','.jpg','.zip','.apk','.mp4','.webp','.blend','.ogg'] or 'Windows安装包.exe' in f.name
            z.write(f,name,compress_type=ZIP_STORED if store else ZIP_DEFLATED)
    with ZipFile(tmp) as z:
        assert z.testzip() is None
        assert names==set(z.namelist())
        assert len(names)==len(z.infolist())
    tmp.replace(out)
    print(out,len(names),out.stat().st_size,hashf(out),flush=True)
    return out

def source_files():
    # A release can be rebuilt without any profile, SDK, credentials, or
    # original campus photographs. Restrict both directories and extensions.
    files=set(map(Path,['package.json','package-lock.json','build.mjs','export.mjs',
                        'bake-roads.mjs','README.md','原生版使用说明.md','长安校区楼栋复核-2.2.0.csv']))
    for root,allowed in {
        'native':'.gd .gdshader .gdshaderinc .tscn .bin .png .jpg .json .txt .glb .uid .import .mjs',
        'native-export':'.nsi .ps1 .mjs .js .gd .py',
        'src':'.js .json .html .css',
        'assets':'.jpg',
        'modeling':'.py .mjs',
    }.items():
        for p in Path(root).rglob('*'):
            if any(a.startswith('.') or a in ['node_modules','vendor','__pycache__','profile'] for a in p.parts):
                continue
            if p.suffix.lower() in allowed.split() and p.is_file():
                files.add(p)
    files.update([Path('native/project.godot'),Path('native/export_presets.cfg')])
    for folder,names in {
        'native-android':'setup.ps1 export.ps1 sign.ps1 preset.cfg README.md',
        'desktop':'App.cs app.manifest build.ps1 bundle.mjs icon.mjs notices.txt selfcheck.js tang.ico tang.png',
        'qa/r22-core':'tour.gd bench.gd',
        'qa/r22-center':'context.json rows.json refs.json views.json',
        'qa/r22-north':'rows.json refs.json views.json extra-views.json',
        'qa/r22-south':'dorm-base.json lake-base.json south-base.json rows.json refs.json views.json',
        'qa':'check-world.mjs directions.mjs test.mjs camera-check.mjs tour.mjs desktop-save.mjs',
        'qa/real-core':'continuous.mjs measure-height.mjs verify.ps1 verify.gd stature.gd route_check.py check-castings.mjs inspect-gallery.py merge.mjs view-order.json additional-order.json',
        share:'先读我.txt NOTICES.txt 地图数据/campus.json 地图数据/地图说明.txt 地图数据/circulation.js 地图数据/street-axis.js',
    }.items():
        files.update(Path(folder)/n for n in names.split())
    for area in ['north','center','south']:
        for name in ['views.json','retake.json','record.json']:
            p=Path('qa/real-'+area)/name
            if p.is_file():files.add(p)
    for name in ['测试记录.md','原生测试.log','二号实验楼通行.json','行走帧时间.json','Windows实测.log','并行负载测试.log','安装文件校验.txt','角色身高.json','安卓验证.txt','游戏复测.json','道路复测.json','取景读取检查.json','动画模型校验.json']:
        if (results/name).is_file():files.add(results/name)
    for f in sorted(files):
        if not f.resolve().is_relative_to(base) or not f.is_file() or f.is_symlink():
            raise ValueError(f)
        if f.suffix.lower() not in ['.glb','.png','.jpg','.ico','.bin']:
            buf=f.read_text(encoding='utf-8-sig')
            if re.search(r'(?i)[a-z]:[/\\]+users[/\\]+|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----',buf):
                raise ValueError('private data in '+str(f))
        yield f,f.as_posix()

if __name__=='__main__':
    if 'source' in sys.argv:
        pack(title+'-Godot双端源码.zip',list(source_files()))
    if 'install' in sys.argv:
        sources=[title+'-Windows安装包.exe',title+'-安卓版.apk','先读我.txt','NOTICES.txt','地图数据/campus.json','地图数据/地图说明.txt','地图数据/circulation.js','地图数据/street-axis.js']
        for a,b in [(share/sources[1],Path(sources[1])),(share/'NOTICES.txt',Path('native/NOTICES.txt'))]:assert hashf(a)==hashf(b)
        z=pack(title+'-双端安装包.zip',[(share/n,n) for n in sources])
        with ZipFile(z) as f:
            for n in sources:
                with f.open(n) as data:assert hashlib.file_digest(data,'sha256').hexdigest()==hashf(share/n)
        paths=[Path(title+'-原生版.exe'),share/sources[0],share/sources[1],z]
        (results/'安装文件校验.txt').write_text(''.join(hashf(f)+'  '+f.name+'\n'for f in paths),encoding='utf-8-sig')
    if 'trailer' in sys.argv:
        src=Path('抖音宣传片')
        pack(title+'-抖音发布包.zip',[(src/n,n) for n in [title+'-60秒宣传片.mp4',title+'-抖音封面.jpg','抖音发布文案与实景署名.txt']])
    if 'art' in sys.argv:
        art=Path('美术工程')
        pack(title+'-Blender美术工程.zip',[(f,f.as_posix()) for f in sorted(art.rglob('*')) if f.suffix.lower() in ('.blend','.glb','.png','.jpg','.txt')])

