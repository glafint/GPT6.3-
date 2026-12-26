from pathlib import Path
s=Path('tools/page.html').read_text('utf-8-sig')
for k,f in [('MAP','data/map.js'),('HISTORY','data/history.js'),('EVENTS','data/events.js'),('APP','tools/app.js')]:
 s=s.replace('/*'+k+'*/',Path(f).read_text('utf-8-sig'))
s=s.replace('</script></html>',"</script><script>"+Path('tools/ui.js').read_text('utf-8-sig')+"</script></html>")
Path('index.html').write_text(s,encoding='utf8')
