import {mo} from './chay-2d.mjs';
const san=async(g)=>{await g.cho();g.bam('Mở phong bì');await g.nghi(1350);g.bam('Vào nhà');await g.cho();g.sk=g.win.document.getElementById('khung').sanKhau;g.man=(x,y)=>g.sk.sangMan({x,y})};
const ok=(t,d)=>console.log(d?'OK  ':'SAI ',t);
const mon=g=>g.luu().cacPhong.khach.mon, tim=(g,i)=>mon(g).find(x=>x.i===i);
const o=(g,t,q='.khay')=>[...g.win.document.querySelectorAll(q+' .o')].find(b=>b.textContent.includes(t));
const P={
F:async()=>{const g=await mo({gio:10});await san(g);const D=g.win.document,to=()=>D.querySelector('.so .to'),S=()=>g.luu().so;
 g.bam('Sổ');await g.cho();ok('sổ mở',!!to());const s0=[...D.querySelectorAll('.nhan-trang button')].length;console.log('số trang',s0-1);
 ok('trang có sẵn chưa bị chép',Object.keys(S().sua).length===0);
 for(let i=0;i<7;i++){ok('trang '+i+' có mảnh '+to().querySelectorAll('.manh').length,true);try{g.bam('Trang sau')}catch{}}
 D.querySelectorAll('.nhan-trang button')[1].click();
 g.bam('Trang trí');const m=to().querySelector('.manh'),i=+m.dataset.i;const l0=m.style.left;
 g.ev(m,'pointerdown',195,400);g.ev(to(),'pointermove',215,420);g.ev(to(),'pointermove',273,484);g.ev(to(),'pointerup',273,484);await g.cho();
 let k=Object.keys(S().sua);ok('kéo mảnh, chỉ trang này được chép',k.length===1);const a=S().sua[k[0]].manh.find(x=>x.i===i);ok('vị trí đổi '+l0+' -> '+a.x,Math.abs(a.x*100-parseFloat(l0)-20)<1);
 const tn=to().querySelector('.tay-nam');ok('có tay nắm',!!tn);const w0=a.w;const px=a.x*390,py=a.y*844;g.ev(tn,'pointerdown',px+50,py);g.ev(to(),'pointermove',px+50,py+40);g.ev(to(),'pointermove',px,py+100);g.ev(to(),'pointerup',px,py+100);await g.cho();
 const b=S().sua[k[0]].manh.find(x=>x.i===i);ok('xoay 90 và to gấp đôi',Math.abs(((b.goc-a.goc+540)%360-180)-90)<1&&Math.abs(b.w/w0-2)<.05);
 g.bam('Hoàn tác');g.bam('Hoàn tác');await g.cho();ok('hoàn tác về trang gốc',Object.keys(S().sua).length===0);
 g.bam('Thêm trang trắng');await g.cho();ok('trang mới',S().them.length===1);const id=S().them[0];
 g.bam('Sticker');D.querySelector('.so .day .o').click();g.ev(to(),'pointerdown',5,5);g.ev(to(),'pointerup',5,5);g.bam('Băng giấy');D.querySelector('.so .day .o').click();
 g.ev(to(),'pointerdown',5,5);g.ev(to(),'pointerup',5,5);g.bam('Chữ');D.querySelector('textarea.viet').value='hôm nay trời đẹp <b>x</b>';g.bam('Xong',D.querySelector('.tren-cung'));await g.cho();
 g.ev(to(),'pointerdown',5,5);g.ev(to(),'pointerup',5,5);g.bam('Nền');[...D.querySelectorAll('.so .day .o')][3].click();g.bam('Bút màu');g.keo(to(),50,100,300,400);await g.cho();
 const t=S().sua[id];ok('đủ mảnh, nét, nền: '+t.manh.map(x=>x.k)+' '+t.nen,t.manh.length===3&&t.net.length===1&&t.net[0].d.length>10&&t.nen!=='cham');ok('chữ không thành thẻ',!to().querySelector('b'));
 g.bam('Tẩy');g.ev(to(),'pointerdown',175,250);g.ev(to(),'pointerup',175,250);ok('tẩy nét',S().sua[id].net.length===0||D.querySelectorAll('.lop-net path').length===0);g.bam('Hoàn tác');await g.cho();ok('lấy lại nét',S().sua[id].net.length===1);
 const ls={};for(let i=0;i<g.win.localStorage.length;i++){const k=g.win.localStorage.key(i);ls[k]=g.win.localStorage.getItem(k)}
 const s=JSON.stringify(S());const g2=await mo({ls,gio:10});await g2.cho();g2.bam('Sổ');await g2.cho();ok('tải lại sổ còn nguyên',JSON.stringify(g2.luu().so)===s);
 g2.bam('Đóng');g2.bam('Cài đặt');const ma=g2.win.document.querySelector('.tam textarea').value;const g3=await mo({gio:10});await san(g3);g3.bam('Cài đặt');g3.win.document.querySelectorAll('.tam textarea')[1].value=ma;g3.bam('Mở nhà từ mã');g3.bam('Thay căn nhà hiện tại?');await g3.cho();const chuan=v=>v&&typeof v==='object'?Array.isArray(v)?v.map(chuan):Object.fromEntries(Object.keys(v).sort().map(k=>[k,chuan(v[k])])):v;const s3=JSON.stringify(chuan(g3.luu().so)),s1=JSON.stringify(chuan(JSON.parse(s)));ok('mã lưu mang theo sổ',s3===s1);if(s3!==s1)console.log(s1.slice(0,900)+'\n'+s3.slice(0,900));
 console.log('lỗi',g.loi,g2.loi,g3.loi)},
G:async()=>{const g=await mo({gio:10});await san(g);const D=g.win.document;g.khung(30);g.anh('phong-moi.png');g.sk.toi?.(2100);
 g.keo(g.cv,380,500,20,500);g.keo(g.cv,380,500,20,500);g.keo(g.cv,380,500,20,500);g.keo(g.cv,380,500,20,500);g.khung(60);g.anh('cua-hoa.png');const p=g.man(2100,700);g.cham(p.x,p.y);for(let i=0;i<8;i++){await g.cho()}
 ok('đi qua cửa vào phòng hoa',!!D.querySelector('.phong-hoa'));ok('9 bó',D.querySelectorAll('.bo-o').length===9);ok('hình bó hoa có lên',D.querySelectorAll('.bo-hinh img').length===10||D.querySelectorAll('.bo-hinh img').length);D.querySelectorAll('.bo-o')[4]?.click();ok('mở thẻ',!!D.querySelector('.the.bo'));g.bam('Đặt lại kệ');ok('đóng thẻ',!D.querySelector('.the.bo'));g.bam('Vào nhà');await g.cho();ok('về nhà',!D.querySelector('.phong-hoa'));
 const x=mon(g).find(m=>m.id==='cuon-so');g.keo(g.cv,20,500,380,500);g.keo(g.cv,20,500,380,500);g.khung(60);const q=g.man(x.x*2300,1100);console.log(q,x);g.anh('ban-so.png');
 for(let y=q.y;y<q.y+80;y+=10){if(D.querySelector('.so'))break;g.cham(q.x,y);await g.cho()}ok('chạm cuốn sổ trên bàn',!!D.querySelector('.so'));console.log('lỗi',g.loi)},
A:async()=>{const g=await mo({gio:10});await san(g);g.bam('Bày đồ');await g.cho();g.khung(30);const n0=mon(g).length;
 g.bam('Bàn, tủ');await g.cho();let p=g.man(560,1300);g.keo(o(g,'Bàn trà'),90,650,p.x,p.y);await g.cho();
 ok('kéo bàn trà từ khay',mon(g).length===n0+1);const ban=mon(g).at(-1);const chan=ban.y*1360;
 g.bam('Bỏ chọn');g.bam('Đồ nhỏ');await g.cho();p=g.man(ban.x*2300,chan-90);g.keo(o(g,'Lọ hoa'),90,650,p.x,p.y);await g.cho();
 const lo=mon(g).at(-1);ok('lọ hoa đứng trên bàn',lo.tren===ban.i);g.anh('chon.png');g.bam('Bỏ chọn');g.khung(10);
 p=g.man(ban.x*2300+60,chan-122);g.keo(g.cv,p.x,p.y,p.x+90,p.y+6);await g.cho();
 let b2=tim(g,ban.i),l2=tim(g,lo.i);ok('bàn di chuyển',b2.x-ban.x>.05);ok('lọ đi theo',Math.abs((l2.x-b2.x)-(lo.x-ban.x))<.002&&l2.tren===ban.i);
 g.bam('Bỏ chọn');g.khung(20);g.anh('ban.png');
 g.bam('Hoàn tác');await g.cho();g.khung(20);ok('hoàn tác',Math.abs(tim(g,ban.i).x-ban.x)<.001);
 p=g.man(ban.x*2300+60,chan-122);const n=mon(g).length;g.keo(g.cv,p.x,p.y,p.x,790);await g.cho();ok('kéo xuống khay là cất',!tim(g,ban.i)&&mon(g).length===n-1);ok('lọ rơi xuống sàn',tim(g,lo.i).tren===undefined&&tim(g,lo.i).y>.74);
 const cu=mon(g).length;o(g,'Cặp cốc').click();await g.cho();ok('chạm để đặt',mon(g).length===cu+1);
 for(const x of['Lật','To','To','Ra trước','Thêm nữa'])g.bam(x);await g.cho();const c=mon(g).at(-1);ok('lật, to, nhân đôi',c.lat===1&&c.co===1.2&&c.id==='cap-coc');g.bam('Cất');
 g.bam('Tường');await g.cho();g.bam('Nhành lá');await g.cho();g.win.document.querySelectorAll('.khay .mau')[2].click();g.bam('Xong');await g.cho();g.khung(60);g.anh('nen.png');
 g.cham(...Object.values(g.man(1156,640)));const den=mon(g).find(m=>m.id==='den-cay');ok('chạm tắt đèn',!den.bat);
 console.log('lỗi',g.loi)},
D:async()=>{const g=await mo({gio:20});await san(g);g.bam('Bày đồ');await g.cho();g.bam('Đèn');await g.cho();o(g,'Đèn lồng').click();await g.cho();g.bam('Bỏ chọn');g.bam('Bàn, tủ');await g.cho();o(g,'Lò sưởi').click();await g.cho();g.bam('Xong');await g.cho();
 const ls={};for(let i=0;i<g.win.localStorage.length;i++){const k=g.win.localStorage.key(i);ls[k]=g.win.localStorage.getItem(k)}
 const s=g.luu();const g2=await mo({ls,gio:20});await g2.cho();ok('tải lại còn nguyên',JSON.stringify(g2.luu()?.cacPhong)===JSON.stringify(s.cacPhong)&&!g2.win.document.querySelector('.mo-dau'));g2.khung(40);g2.anh('dem.png');
 g2.bam('Cài đặt');const ma=g2.win.document.querySelector('.tam textarea').value;console.log('độ dài mã',ma.length);
 const g3=await mo({gio:10});await san(g3);g3.bam('Cài đặt');const t=g3.win.document.querySelectorAll('.tam textarea')[1];t.value=ma.slice(0,-3);g3.bam('Mở nhà từ mã');ok('mã thiếu bị từ chối',mon(g3).length===9);t.value='xin chào\n'+ma.replace(/(.{60})/g,'$1\n');g3.bam('Mở nhà từ mã');g3.bam('Thay căn nhà hiện tại?');await g3.cho();ok('mở từ mã',JSON.stringify(g3.luu().cacPhong)===JSON.stringify(s.cacPhong));console.log('lỗi',g.loi,g2.loi,g3.loi)},
E:async()=>{for(const h of ['{"phienBan":1,"cacPhong":{"khach":{"mon":[{"id":5},null]}}}','rác','{"phienBan":99,"cacPhong":{}}','{"phienBan":1,"cacPhong":{}}']){const x=await mo({ls:{'anni6m.tien-trinh':h},gio:10});await x.cho();ok('bản lưu hỏng vẫn mở được: '+h.slice(0,24),x.loi.length===0)}},
B:async()=>{const g=await mo({gio:10});await san(g);g.bam('Ra vườn');await g.cho();g.khung(60);g.anh('vuon0.png');
 g.bam('Gieo');await g.cho();g.khung(20);['Cúc hoạ mi','Tulip','Oải hương','Hướng dương','Cẩm tú cầu','Păng xê'].forEach((t,i)=>{g.bam(t);g.keo(g.cv,20+(i%2)*20,455+i*20,375,455+i*20,18)});
 await g.cho();const n=g.luu().vuon.length;ok('gieo theo nét rê',n>15);g.anh('gieo.png');
 g.bam('Tưới');await g.cho();g.khung(10);for(let l=0;l<3;l++){for(let y=880;y<1360;y+=95){const p=g.man(0,y);g.keo(g.cv,20,p.y,389,p.y,9)}await g.nghi(500)}
 {const p=g.man(0,1130);g.ev(g.cv,'pointerdown',230,p.y);for(let i=0;i<20;i++){g.ev(g.cv,'pointermove',230+i%2,p.y);g.khung(1)}g.anh('tuoi.png');g.ev(g.cv,'pointerup',230,p.y)}
 const no=g.luu().vuon.filter(c=>c.chang===3).length;ok('hoa nở '+no+'/'+n,no>n*.6);
 g.bam('Dời');const c=g.luu().vuon.find(c=>c.chang===3&&g.man(c.x*2400,0).x>60&&g.man(c.x*2400,0).x<300);let a=g.man(c.x*2400,c.y*1360-90);g.keo(g.cv,a.x,a.y,a.x+10,825);ok('dời hoa xuống cuối để cất',g.luu().vuon.length===n-1);g.bam('Hoàn tác');ok('hoàn tác vườn',g.luu().vuon.length===n);
 g.bam('Dạo');g.bam('Giờ thật');g.bam('Ban ngày');await g.cho();g.khung(30);g.anh('vuon2.png');g.bam('Chiều vàng');await g.cho();g.khung(30);g.anh('vuon3.png');g.bam('Đêm sao');g.bam('Vào nhà');await g.cho();g.khung(60);g.anh('mua.png');console.log('lỗi',g.loi)},
C:async()=>{const g=await mo({gio:10});await san(g);g.bam('Thay đồ');await g.cho();const gu=()=>g.win.document.querySelector('.guong canvas');g.anh('tu1.png',gu());
 g.bam('Áo');await g.cho();o(g,'Áo len','.man').click();await g.cho();let n=g.luu().nhanVat;ok('mặc áo thay váy',n.ao?.id==='len'&&!n.vay&&!!n.duoi);
 g.bam('Bộ đã lưu');await g.cho();o(g,'Chạm để lưu','.man').click();ok('lưu bộ',!!g.luu().boDo[0]);
 for(let i=0;i<3;i++){g.bam('Bất ngờ');await g.cho();await g.nghi(500);g.anh('ngau'+i+'.png',gu())}
 g.bam('Xong');g.bam('Trang điểm');await g.cho();g.bam('Phấn mắt');const c=gu(),d0=g.luu().nhanVat.mat.dam;g.keo(c,110,644,190,644,20);await g.cho();ok('quét phấn mắt',g.luu().nhanVat.mat.dam>d0);
 g.bam('Kiểu có sẵn');await g.cho();g.bam('Cô tiên vườn');await g.cho();g.anh('mat.png',c);g.bam('Xong');console.log('lỗi',g.loi)}};
await P[process.argv[2]]().catch(e=>console.log('HỎNG',e.stack.slice(0,600)));process.exit(0)
