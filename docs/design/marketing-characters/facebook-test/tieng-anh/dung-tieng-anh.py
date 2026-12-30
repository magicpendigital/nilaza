# English trial of fb-01, fb-05, fb-06: same drawings and layout code as the Vietnamese posts, only the words change.
# python dung-tieng-anh.py <repo root>. Writes only into tieng-anh/; the scheduled Vietnamese files are never touched.
import sys,importlib.util
from PIL import Image,ImageDraw
R=sys.argv[1];F=R+'/docs/design/marketing-characters/facebook-test/';sys.argv=sys.argv[:2]
s=importlib.util.spec_from_file_location('l2',F+'dung-lot-2.py');l2=importlib.util.module_from_spec(s);s.loader.exec_module(l2)
EN={'Đừng hỏi lá bài bao giờ hết buồn.':"The card didn’t say when I’d feel better.",'Hỏi tối nay ăn gì trước đã.':'It asked if I’d eaten.',
'Kế hoạch nằm nghỉ':'How a Virgo','của một Xử Nữ':'does nothing','Viết kế hoạch':'Make a plan','nằm nghỉ':'',
'Nằm, từ 14:00':'Do nothing,','đến 14:20':'2:00 to 2:20','Kiểm tra lại xem':'Review','nằm đúng chưa':'how it went',
'Định viết nhật ký':'Tonight I’ll write','cho thật sâu sắc.':'something\nprofound.','Bốn tiếng sau.':'Four hours later.','“Hôm nay':'“Good','canh ngon.”':'soup.”'}
text,length,save=ImageDraw.ImageDraw.text,ImageDraw.ImageDraw.textlength,Image.Image.save
def shrink(f,t): # keep the headline inside the same margins
    while length(ImageDraw.Draw(Image.new('L',(1,1))),t,font=f)>940:
        f=f.font_variant(size=f.size-1)
    return f
def en_text(self,xy,t,font=None,**k):
    if font.size==72:font=shrink(font,max((v for v in EN.values() if '\n' not in v),key=len))
    for i,l in enumerate(EN[t].split('\n')):text(self,(xy[0],xy[1]+i*int(font.size*1.16)),l,font=font,**k) # \n: the English line would hit the pen
def en_length(self,t,font=None,**k):return max(length(self,l,font=shrink(font,l),**k) for l in EN.get(t,t).split('\n'))
def en_save(self,p,*a,**k):assert p.startswith(F+'fb-');save(self,p.replace(F,F+'tieng-anh/').replace('.png','-en.png'),*a,**k)
ImageDraw.ImageDraw.text,ImageDraw.ImageDraw.textlength,Image.Image.save=en_text,en_length,en_save
l2.d.fb01('fb-01-an-gi-v2.png');l2.fb05();l2.fb06()
