# Build one mca post package (goi-dang.json, version 1) per draft. python dong-goi.py <repo root> [post codes]
import sys,re,json,hashlib,os,subprocess
R=sys.argv[1];D='docs/design/marketing-characters/';O=D+'facebook-test/'
cap={m[0]:m[1].strip() for m in re.findall(r'^## (\S+)\n(.*?)(?=^## |\Z)',open(R+'/'+O+'loi-dang.md',encoding='utf8').read(),re.S|re.M)}
def ref(p):
    b=open(R+'/'+p,'rb').read();s=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',R+'/'+p]));v=[x for x in s['streams'] if x['codec_type']=='video'][0];film=p.endswith('.mp4')
    n,d=map(int,v['r_frame_rate'].split('/'))
    return dict(duong_dan=p,sha256=hashlib.sha256(b).hexdigest(),dung_luong=len(b),rong=v['width'],cao=v['height'],giay=round(float(s['format']['duration']),2) if film else None,fps=n/d if film else None,ma_hinh=v['codec_name'] if film else None,co_tieng=any(x['codec_type']=='audio' for x in s['streams']) if film else None)
for ma,ten,tep,fmt in[('fb-01-an-gi','Hỏi tối nay ăn gì trước đã',O+'fb-01.png','feed'),('fb-02-ngu-som','Số lần hứa ngủ sớm cũng là 7',O+'fb-02-reel-2d.mp4','reel'),('fb-03-go-roi-xoa','Gõ rồi xóa',D+'3d/go-roi-xoa-thu-4.mp4','reel'),
  ('fb-04-dep-lech','Đầu năm rút lá The Fool',O+'fb-04.png','feed'),('fb-05-danh-sach','Kế hoạch nằm nghỉ của một Xử Nữ',O+'fb-05.png','feed'),('fb-06-nhat-ky','Hôm nay canh ngon',O+'fb-06.png','feed'),('fb-07-hoi-la-bai','Hỏi lá bài sếp có duyệt đơn nghỉ phép không',O+'fb-07-reel-2d.mp4','reel')]:
    if sys.argv[2:] and ma not in sys.argv[2:]:continue # scheduled packages stay untouched
    k='video' if fmt=='reel' else 'anh'
    g=dict(phien_ban=1,ma_bai=ma,du_an='nilaza',ten=ten,tep={k:ref(tep)},phu_de=None,anh_bia=None,ban_theo_kenh=[dict(khoa=ma+'#facebook',kenh='facebook',cach_dang='tu-dong',dinh_dang=fmt,tep=k,tieu_de=None,loi_dang=cap[ma],gio_de_xuat=None)],khai_bao_ai={'hinh_anh':True,'giong_doc':False})
    os.makedirs(R+'/'+O+'goi/'+ma,exist_ok=True);json.dump(g,open(R+'/'+O+'goi/'+ma+'/goi-dang.json','w',encoding='utf8',newline='\n'),ensure_ascii=False,indent=1);print(ma,g['tep'][k]['dung_luong'])
