"""Build a portable dashboard with an embedded report and no network dependency."""
from pathlib import Path
from base64 import b64encode
root=Path(__file__).parent
def bundle():
    html=(root/'index.html').read_text(encoding='utf8')
    pdf=b64encode((root/'Zippto-Decision-Report.pdf').read_bytes()).decode()
    for f in ['data.js','app.js']:
        src=(root/f).read_text(encoding='utf8')
        if f=='app.js':
            src="const reportUrl=URL.createObjectURL(new Blob([Uint8Array.from(atob('"+pdf+"'),c=>c.charCodeAt(0))],{type:'application/pdf'}));\n"+src
            src=src.replace('href="Zippto-Decision-Report.pdf" download', '''href="'+reportUrl+'" download="Zippto-Decision-Report.pdf"''')
        html=html.replace('<script src="'+f+'"></script>','<script>'+src+'</script>')
    return html
if __name__=='__main__':Path('Zippto-Dashboard-Verified.html').write_text(bundle(),encoding='utf8')
