import re,json,pathlib
brief=pathlib.Path('brief.md').read_text(encoding='utf8')
groups={}
for i,g in enumerate(['Games','PDF Tools','Image Tools','Document Tools','Video Tools','Audio Tools','Download from Link','Developer Tools','Everyday Utilities'],5):
    part=brief.split(f'## {i}. ')[1].split('\n## ')[0]
    part=re.split('### Gaming|### Image processing|### Downloader',part)[0]
    groups[g]=[x.split(', with')[0] for x in re.findall(r'^(?:- |\d+\. )(.+)$',part,re.M)] if i!=11 else [g]
pathlib.Path('static/catalog.json').write_text(json.dumps(groups,indent=2))

