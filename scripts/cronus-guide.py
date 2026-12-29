"""Create the one-page ThinkPad checklist with ReportLab on Linux."""
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics

for alias, font in [('Sans','DejaVuSans'),('Bold','DejaVuSans-Bold'),('Display','DejaVuSerif'),('Code','DejaVuSansMono')]:
    pdfmetrics.registerFont(TTFont(alias,'/usr/share/fonts/truetype/dejavu/'+font+'.ttf'))
page = canvas.Canvas('dist/Cronus-ThinkPad.pdf',pagesize=(612,792))
page.setTitle('Cronus  /  ThinkPad L13 Yoga  /  First boot')
ink, dim, gold, jade, paper = ('#0a1827','#324558','#fec482','#126454','#faf8f2')
def rect(x, y, w, h, fill):
    page.setFillColor(HexColor(fill))
    page.rect(x,792-y-h,w,h,fill=1,stroke=0)
def line(x,y,value,f='Sans',size=10,color=dim):
    assert x+pdfmetrics.stringWidth(value,f,size)<584, value
    page.setFillColor(HexColor(color))
    page.setFont(f,size)
    page.drawString(x,792-y,value)
def link(x,y,value,url):
    line(x,y,value,'Bold',10,jade)
    w=pdfmetrics.stringWidth(value,'Bold',10)
    page.setStrokeColor(HexColor(jade))
    page.line(x,789-y,x+w,789-y)
    page.linkURL(url,(x,787-y,x+w,805-y),relative=0)
def step(num,y,title):
    line(37,y,num,'Bold',11,jade)
    line(68,y,title,'Display',16,ink)
def body(y,*rows):
    for i,row in enumerate(rows): line(68,y+i*15,row)

base='https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/'
rect(0,0,612,792,paper)
rect(0,0,612,111,ink)
line(37,29,'A T H A N O R     /     C R O N U S                                    L 1 3   Y O G A', 'Bold',9,gold)
line(35,66,'First light on the ThinkPad','Display',26,paper)
line(37,90,'Windows PC    /    64 GB SD card in a USB reader    /    Ubuntu live session','Sans',10,paper)
page.saveState()
page.translate(527,739)
page.rotate(20)
page.setStrokeColor(HexColor(gold))
page.setLineWidth(0.8)
page.circle(0,0,26)
for k in range(3):
    page.ellipse(-46-k*4,-8-k*2,46+k*4,8+k*2)
page.restoreState()
step('01',143,'Download on the Windows PC')
link(68,167,'Ubuntu 24.04 LTS','https://releases.ubuntu.com/24.04/')
link(208,167,'Rufus','https://rufus.ie/')
link(274,167,'Cronus Linux kit',base+'Cronus-Linux-x64.tar.gz')
link(407,167,'Try in Windows first',base+'Cronus.html')
body(190,'Choose Ubuntu Desktop for 64-bit PC (AMD64). Leave the ISO and the Linux kit intact.',
     'Keep both on the PC. The kit includes its own runtime. The ISO supplies the OS.')
step('02',239,'Prepare only the blank card')
rect(61,250,517,28,'#fae5cc')
line(68,268,'Rufus erases the selected device. Unplug other external drives first.','Bold',10,'#753519')
body(296,'Plug in the reader. Verify its name and capacity in Rufus, about 59.6 GiB. If uncertain, stop.',
     'Select the Ubuntu ISO. Choose GPT and UEFI if offered. Keep filesystem defaults.',
     'Recheck the device before START. Use ISO Image mode if asked. Wait for READY.',
     'Afterward, copy Cronus-Linux-x64.tar.gz to the top level of the large Ubuntu volume.',
     'If read-only, use another USB device or download the kit in Ubuntu. Decline any format',
     'prompts. Safely eject the reader.')
step('03',405,'Boot the ThinkPad once')
body(425,'Use a compatible laptop charger on a hard, ventilated surface. Insert the USB reader.',
     'Power on and tap F12 at the Lenovo logo. Try Fn + F12 if needed. Choose the USB reader.',
     'Choose Try or Install Ubuntu, then Try Ubuntu. Leave the internal 256 GB drive alone.',
     'If the reader is absent, try another port or a conventional USB flash drive. Stop before',
     'any install, erase or partition step. Old Windows data may still be recoverable.')
step('04',519,'Start the observatory')
body(540,'Press Ctrl + Alt + T. With the kit on the boot medium, run each line in Terminal.')
rect(61,551,517,82,ink)
for n,command in enumerate(['cd "$HOME"', 'tar -xzf /cdrom/Cronus-Linux-x64.tar.gz','cd "$HOME/Cronus"','bash station/start.sh']):
    line(74,569+n*17,command,'Code',10.2,paper)
body(653,'If the kit is in Downloads, use ~/Downloads/ in place of /cdrom/ on the second line.',
     'Leave Terminal open. In Firefox, visit http://127.0.0.1:4173/ and watch the tick count.',
     'Close the tab and reopen it a minute later. Time should have kept moving.')
line(68,710,'Before shutdown, export the world.','Bold',11,ink)
body(728,'Try Ubuntu is temporary. Use Archive → Save world and copy the JSON to another writable',
     'device. Press Ctrl + C in Terminal to stop Cronus, then shut down from the Ubuntu menu.')
link(68,771,'Full guide and permanent setup','https://github.com/colegleason1-jpg/Beastly/blob/work/THINKPAD.md')
page.save()
