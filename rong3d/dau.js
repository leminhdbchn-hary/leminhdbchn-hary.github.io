/* Luật trận đấu mỗi ngày. Chỉ dữ liệu và phép tính, không đụng tới 3D hay giao diện (quái: quai.js, màn đấu: tran.js).
   - Bốn hệ: Lửa khắc Lá, Lá khắc Nước, Nước khắc Lửa; Trăng không khắc ai và không bị ai khắc. Bé lai mang hệ của cả hai gốc.
   - Sức mạnh chỉ đến từ sổ (0..5 mỗi mặt): ghi = máu, chi = sức đánh, tk = giáp. Tuổi và độ hiếm KHÔNG làm mạnh hơn.
   - Trả lời đúng một câu tiếng Anh (hoc.js) thì bé mới ra đòn; sai thì mất lượt. .85 trong danh() là để người đúng 6 trên 10 câu vẫn hay thắng.
   - Con đầu ngày theo thứ, thắng xong gặp con kế tiếp. Mỗi ngày tối đa TRAN_NGOC trận thắng được ngọc; đá ấp, bụi sao chỉ ở trận thắng đầu ngày. Thua không mất gì. */
export const HE_DAU=['Lửa','Lá','Nước','Trăng'],HE_GOC=[0,1,3,0,1,2,2];   /* Cam Đào Tím Đỏ Ngọc Biển Tuyết */
export const heDau=goc=>[...new Set(goc.map(x=>HE_GOC[x]))];
export const khac=(a,b)=>a<3&&b<3&&(a+1)%3===b;   /* a khắc b */
/* thưởng: da = đá ấp (trứng nở sớm một ngày), bui = bụi sao (gấp đôi cơ hội ra giống hiếm). Thứ tự: thứ Hai → Chủ nhật.
   kieu: nhịp ra đòn lặp lại: d đánh, g gồng (lượt sau đánh mạnh), n nghỉ */
export const QUAI=[
  {ten:'Quỷ Tiêu Hoang',he:0,mau:128,danh:15,kieu:'ddgd',thuong:['da'],noi:'Thấy gì cũng muốn mua, ví ai mở ra là chui vào.',don:'ném túi đồ',thua:'ôm túi đồ chạy mất'},
  {ten:'Yêu Tinh Lãi Vay',he:1,mau:132,danh:14,kieu:'dgdd',thuong:['bui'],noi:'Mỗi đêm lại lén cộng thêm một chút tiền lãi.',don:'tính thêm lãi',thua:'bị trả hết nợ, teo nhỏ lại'},
  {ten:'Ma Trà Sữa',he:2,mau:122,danh:15,kieu:'dddg',thuong:['da'],noi:'Một ly thôi mà, ngày nào nó cũng nói vậy.',don:'bắn trân châu',thua:'tan hết đá, xẹp lép'},
  {ten:'Cáo Giảm Giá',he:0,mau:128,danh:14,kieu:'dgd',thuong:['bui'],noi:'Giảm 50% món bạn không cần thì vẫn là tốn 50%.',don:'quăng thẻ giảm giá',thua:'cụp đuôi vì hết hàng'},
  {ten:'Bóng Ma Quên Ghi',he:2,mau:122,danh:16,kieu:'dndg',thuong:['da'],noi:'Khoản nào quên ghi là nó nuốt luôn.',don:'nuốt một trang sổ',thua:'bị ghi vào sổ, hiện nguyên hình'},
  {ten:'Sâu Đăng Ký Ngầm',he:1,mau:132,danh:14,kieu:'ddg',thuong:['bui'],noi:'Dùng thử miễn phí rồi trừ tiền mỗi tháng.',don:'âm thầm trừ tiền',thua:'bị huỷ đăng ký'},
  {ten:'Đại Vương Nợ',he:3,mau:142,danh:15,kieu:'dgddg',thuong:['da','bui'],noi:'Trùm cuối tuần, lớn lên nhờ nợ nần của người khác.',don:'giáng búa nợ',thua:'rơi mất vương miện'},
];
export const VAT={da:['Đá ấp','Trứng nở sớm một ngày'],bui:['Bụi sao','Gấp đôi cơ hội ra giống hiếm trong một lần lai']};
const soNgay=s=>{const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)/864e5;};
export const thu=s=>(soNgay(s)+3)%7;   /* 0 = thứ Hai */
export const quaiNgay=(s,tran=0)=>(thu(s)+tran)%7;   /* tran: số trận đã thắng trong ngày, mỗi trận sau gặp một con khác */
export const TRAN_NGOC=10;   /* mỗi ngày tối đa bấy nhiêu trận thắng được ngọc, mỗi trận 1 ngọc */
export const CAN=3,CAP_MAX=5,capQuai=thang=>Math.min(CAP_MAX,1+Math.floor(thang/7));   /* CAN: năng lượng cho một lần tung tài */
/* bắt đầu trận. suc: {ghi,chi,tk} 0..5; he: các hệ của bé; q: số thứ tự quái; thang: số trận đã thắng */
export function vaoTran(suc,he,q,thang=0){
  const Q=QUAI[q],k=1+.07*(capQuai(thang)-1),mau=100+10*suc.ghi,bi=he.some(h=>khac(Q.he,h));
  return {q,he,suc,luot:0,mau,mauMax:mau,mauQ:Math.round(Q.mau*k),mauQMax:Math.round(Q.mau*k),nl:1,gong:false,bi,k,xong:0};   /* xong: 1 thắng, -1 thua */
}
export const sapDanh=t=>t.gong?'manh':{d:'danh',g:'gong',n:'nghi'}[QUAI[t.q].kieu[t.luot%QUAI[t.q].kieu.length]];
/* sức một đòn của bé: h là hệ dùng để đánh; tai = tung tài riêng (tự chọn hệ có lợi nhất) */
export function sucDon(t,h,tai){const Q=QUAI[t.q],c=x=>khac(x,Q.he)?1.4:khac(Q.he,x)?.75:1,he=tai?Math.max(...t.he.map(c)):c(h);return (13+2*t.suc.chi)*(tai?2.3:1)*he;}
/* một lượt. lam: {k:'don',he} | {k:'tai'} | {k:'thu'} | {k:'hut'} (trả lời sai câu tiếng Anh: mất lượt). Trả về các việc theo thứ tự để diễn: [{ai:'be'|'quai',k,mat,hieu?}] */
export function danh(t,lam,ngau=Math.random){
  if(t.xong)return [];const Q=QUAI[t.q],y=sapDanh(t),ra=[],lech=()=>.9+.2*ngau();let thu_=false;
  if(lam.k==='tai'&&t.nl<CAN)return [];
  if(lam.k==='hut')ra.push({ai:'be',k:'hut',mat:0});
  else if(lam.k==='thu'){thu_=true;t.nl=Math.min(CAN,t.nl+1);const hoi=Math.min(t.mauMax-t.mau,7);t.mau+=hoi;ra.push({ai:'be',k:'thu',mat:0,hoi});}
  else{const tai=lam.k==='tai',mat=Math.max(1,Math.round(sucDon(t,lam.he,tai)*lech()));t.nl=tai?t.nl-CAN:Math.min(CAN,t.nl+1);t.mauQ=Math.max(0,t.mauQ-mat);
    const h=tai?null:lam.he;ra.push({ai:'be',k:tai?'tai':'don',he:h,mat,hieu:tai?'':khac(h,Q.he)?'khac':khac(Q.he,h)?'bi':''});}
  if(!t.mauQ){t.xong=1;return ra;}
  /* tung tài đúng lúc quái đang gồng thì nó mất đà */
  if(lam.k==='tai'&&(t.gong||y==='gong')){t.gong=false;t.luot++;ra.push({ai:'quai',k:'choang',mat:0});return ra;}
  if(y==='gong'){t.gong=true;ra.push({ai:'quai',k:'gong',mat:0});}
  else if(y==='nghi')ra.push({ai:'quai',k:'nghi',mat:0});
  else{const manh=y==='manh';t.gong=false;let m=Q.danh*.85*t.k*(manh?2.3:1)*(t.bi?1.2:1)*(1-.06*t.suc.tk)*lech();if(thu_)m*=manh?.25:.4;m=Math.max(1,Math.round(m));t.mau=Math.max(0,t.mau-m);ra.push({ai:'quai',k:manh?'manh':'danh',mat:m,do:thu_});if(!t.mau)t.xong=-1;}
  if(y!=='manh')t.luot++;return ra;
}
