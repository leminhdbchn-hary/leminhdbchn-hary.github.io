/* Các giống rồng lai: bảng màu, sừng, cánh, hoa văn và luật di truyền. Tệp này chỉ có dữ liệu và phép tính, không đụng tới 3D.
   Bảy bé gốc là hệ 0..6 (khớp MAU trong rong.js): Cam, Đào, Tím, Đỏ, Ngọc, Biển, Tuyết. Mỗi giống lai mang hai hệ (goc).
   Khi lai, mỗi bên góp ngẫu nhiên một hệ của mình; cặp hệ đó tra bảng CAP ra giống con. Bảng tỉ lệ cho người chơi xem và phép
   gieo quẻ dùng CHUNG hàm tiLe nên con số trên màn luôn là số thật. */
export const HE=['Cam','Đào','Tím','Đỏ','Ngọc','Biển','Tuyết'];
export const BAC=['Thường','Hiếm','Cực hiếm'];
export const SUNG={nai:'sừng nai',xoan:'sừng xoắn',sanho:'sừng san hô',la:'sừng cành lá',hoa:'sừng cành đào',pha:'sừng pha lê',trang:'sừng trăng',set:'sừng tia sét',lua:'mào lửa',vuong:'sừng vương giả',keo:'sừng kẹo que',rau:'râu ong',bo:'sừng bò',den:'sừng treo đèn lồng',lan:'một sừng xoắn giữa trán',cao:'tai cáo',nhon:'sừng nhọn',xu:'sừng ngọn xu vàng'};
export const CANH={doi:'cánh dơi',vay:'cánh vây',la:'cánh lá',buom:'cánh bướm',pha:'cánh pha lê',long:'cánh lông vũ',ong:'cánh ong',may:'cánh mây',khong:'không có cánh'};
/* dáng người khác hẳn (hình: DANG trong phukien.js) */
export const DANG_TEN={quy:'thân tròn, cõng mai rùa',may:'mình phủ mây bông',ca:'vây lưng và đuôi cá',giap:'hai hàng phiến gai, đuôi chuỳ',cong:'đuôi công xoè quạt',tinh:'tinh thể mọc trên lưng',lan:'chân cao, đuôi bờm',cuuvi:'chín cái đuôi',xa:'cổ và đuôi thật dài'};
/* than/sang/bung/lua/ngon/kem/sung/mat: như MAU. canhM: [gốc, ngọn] màu cánh. hoa: hoa văn trên da. hat: hạt bay quanh (chỉ giống hiếm) */
export const GIONG=[
  {ten:'Dung Nham',bac:0,goc:[3,0],sungL:'xoan',canhL:'doi',hoa:1,ta:'Vảy đá sẫm, khe nứt rực lửa. Trời lạnh cả bầy hay xúm lại sưởi.',
    than:'#5a3a3e',sang:'#7a4a46',bung:'#ffcf96',lua:'#ff5a1c',ngon:'#ffc23a',kem:'#ffd9a8',sung:'#4a3034',canhM:['#e8431a','#ff9a2e'],mat:['#ffb347','#b8420e','#2a0a04']},
  {ten:'San Hô',bac:0,goc:[5,1],sungL:'sanho',canhL:'vay',hoa:10,ta:'Mang màu nước biển nông và rặng san hô hồng. Thích được tắm nhất nhà.',
    than:'#2fb9c4',sang:'#6fe0d8',bung:'#fff3e6',lua:'#ff6f7d',ngon:'#ffb3a6',kem:'#fff1ea',sung:'#ff8578',canhM:['#ff8a86','#ffd9c4'],mat:['#4fc0c4','#14606a','#04242a']},
  {ten:'Lá Non',bac:0,goc:[4,0],sungL:'la',canhL:'la',hoa:9,ta:'Chồi non mọc ngay trên sừng. Đi tới đâu thơm mùi cỏ tới đó.',
    than:'#8cc63f',sang:'#b9e05c',bung:'#fffbd6',lua:'#3f8f2e',ngon:'#9fd64a',kem:'#fbffe2',sung:'#a9743f',canhM:['#4aa23a','#c4ea6a'],mat:['#9a8a2e','#4f4a10','#1a1804']},
  {ten:'Anh Đào',bac:0,goc:[1,6],sungL:'hoa',canhL:'buom',hoa:4,ta:'Hoa đào nở trên sừng và trên lưng, đúng kiểu ngày Tết.',
    than:'#ffc4d4',sang:'#ffdfe6',bung:'#ffffff',lua:'#f0608e',ngon:'#ffb6cc',kem:'#ffffff',sung:'#9a6a58',canhM:['#ff86ac','#fff0f4'],mat:['#c86a8c','#7a2a4a','#2a0c1a']},
  {ten:'Băng Tinh',bac:0,goc:[6,5],sungL:'pha',canhL:'pha',hoa:6,ta:'Sừng và cánh trong như băng. Hắt hơi một cái là có tuyết.',
    than:'#a9dcf7',sang:'#d8f2ff',bung:'#ffffff',lua:'#4f9fe0',ngon:'#c4ecff',kem:'#f6fdff',sung:'#3fb4f5',canhM:['#4fa8f0','#e4faff'],mat:['#6ac4f0','#1c5a9c','#06203c']},
  {ten:'Mộng Mơ',bac:0,goc:[2,1],sungL:'trang',canhL:'buom',hoa:11,ta:'Nửa hồng nửa tím như trời chập tối. Ngủ nhiều nhất nhà.',
    than:'#b48cf0',sang:'#ffb0dc',bung:'#fff2fb',lua:'#8a5ae0',ngon:'#ff9ed6',kem:'#fff4fd',sung:'#ffe08a',canhM:['#9a6af0','#ffc0ea'],mat:['#c07ae8','#5a2a9c','#1c0a3a']},
  {ten:'Sấm Sét',bac:1,goc:[2,0],sungL:'set',canhL:'doi',hoa:5,hat:'set',ta:'Tia chớp chạy dọc thân, lâu lâu loé sáng một cái.',
    than:'#3f4fae',sang:'#5f74e0',bung:'#fff3c0',lua:'#4a3cc8',ngon:'#ffe14a',kem:'#fff8d8',sung:'#ffd21f',canhM:['#3a48a8','#ffd84a'],mat:['#ffd84a','#b87a08','#2c1a02']},
  {ten:'Cực Quang',bac:1,goc:[4,2],sungL:'nai',canhL:'vay',hoa:3,hat:'sao',ta:'Dải sáng xanh tím trôi chậm trên da, đẹp nhất lúc phòng lên đèn.',
    than:'#1f5f78',sang:'#2f9a96',bung:'#e2fff4',lua:'#4fe0b0',ngon:'#b79aff',kem:'#ecfff8',sung:'#b8f5dc',canhM:['#2fb8a0','#b79aff'],mat:['#5fe8c0','#176a72','#04242c']},
  {ten:'Phượng Lửa',bac:1,goc:[3,1],sungL:'lua',canhL:'long',hoa:12,hat:'lua',ta:'Vảy viền vàng, cánh lông vũ đỏ rực. Dáng đi lúc nào cũng oai.',
    than:'#e0304a',sang:'#ff6a3c',bung:'#fff0cc',lua:'#c4183a',ngon:'#ffb42e',kem:'#fff0cf',sung:'#ffc02e',canhM:['#d8203c','#ffc83a'],mat:['#ffb02e','#a83a0c','#300a04']},
  {ten:'Thiên Hà',bac:1,goc:[2,5],sungL:'trang',canhL:'pha',hoa:2,hat:'sao',ta:'Cả bầu trời đêm nằm trên lưng, sao nhấp nháy thật.',
    than:'#2a2c78',sang:'#4a48b0',bung:'#e4e0ff',lua:'#7a4ae0',ngon:'#ff9ae0',kem:'#ece8ff',sung:'#cfd8ff',canhM:['#3a3498','#e88ae8'],mat:['#a08aff','#3a2a9c','#0c0830']},
  {ten:'Hoàng Kim',bac:2,goc:[0,3],sungL:'vuong',canhL:'long',hoa:7,hat:'sao',ta:'Vàng ròng từ đầu tới đuôi, trán đính hồng ngọc. Cặp nào cũng có thể ra, nhưng hiếm lắm.',
    than:'#f0b02c',sang:'#ffd462',bung:'#fff4d0',lua:'#e08a10',ngon:'#ffe89a',kem:'#fff6da',sung:'#ffc93c',canhM:['#e8a01c','#fff0b0'],mat:['#e83a4a','#8c1024','#2c0408']},
  {ten:'Cầu Vồng',bac:2,goc:[1,5],sungL:'pha',canhL:'long',hoa:8,hat:'sao',ta:'Đủ bảy sắc của bảy bé gốc. Chỉ ra khi cả bố lẫn mẹ đều là rồng lai.',
    than:'#ffb0c8',sang:'#fff0d0',bung:'#ffffff',lua:'#ff7aa8',ngon:'#8ad8ff',kem:'#ffffff',sung:'#ff8ad0',canhM:['#ff9ac0','#9ae0ff'],mat:['#a88aff','#4a5ac8','#101440']},
  {ten:'Kẹo Bông',bac:0,goc:[1,5],sungL:'keo',canhL:'may',hoa:19,ta:'Ngọt từ đầu tới đuôi. Đừng để bạn nào liếm thử.',
    than:'#ffb8dc',sang:'#ffd8ee',bung:'#fffaf4',lua:'#7ad4f4',ngon:'#ffd0ea',kem:'#ffffff',sung:'#ffffff',canhM:['#ffc4e4','#c4ecff'],mat:['#6cc8f0','#2a5a9c','#0a1c3a']},
  {ten:'Dưa Hấu',bac:0,goc:[3,4],sungL:'la',canhL:'la',hoa:13,ta:'Ngoài xanh trong đỏ, bụng còn nguyên hạt. Mùa hè đắt khách nhất.',
    than:'#4fae4a',sang:'#7ccc5c',bung:'#ff5a5f',lua:'#1f6a34',ngon:'#86d864',kem:'#fff6ea',sung:'#7a5a34',canhM:['#2f8a3c','#a4e07a'],mat:['#8a3a2e','#4a1410','#1a0604']},
  {ten:'Ong Mật',bac:0,goc:[0,4],sungL:'rau',canhL:'ong',hoa:14,ta:'Chăm nhất nhà, sáng nào cũng dậy sớm đi gom từng giọt mật.',
    than:'#ffc52a',sang:'#ffd95a',bung:'#fff3c4',lua:'#3a2a20',ngon:'#ffb52a',kem:'#fff2c8',sung:'#3a2a20',canhM:['#cfeaf8','#ffffff'],mat:['#c07a1e','#5a2e08','#1c0e04']},
  {ten:'Bánh Chưng',bac:0,goc:[4,6],sungL:'la',canhL:'khong',hoa:15,ta:'Gói lá dong, buộc lạt vuông vức. Tết mà thiếu bé này là không xong.',
    than:'#5f8f3a',sang:'#86b050',bung:'#fbf6dc',lua:'#d8323a',ngon:'#ffb04a',kem:'#fffbe8',sung:'#8a6a3c',canhM:['#4a7a2e','#a8c868'],mat:['#9a7a2e','#4a3a10','#1a1404']},
  {ten:'Long Quy',bac:0,goc:[4,5],sungL:'bo',canhL:'khong',hoa:18,dang:'quy',ta:'Cõng cả ngôi nhà trên lưng, đi chậm mà chắc. Rất hợp với tiết kiệm.',
    than:'#6cc09a',sang:'#98dcb0',bung:'#fff4d0',lua:'#2f7a6a',ngon:'#7ad0a8',kem:'#f8ffec',sung:'#f0dcae',canhM:['#4a9a80','#b0e4c4'],mat:['#8a7a3a','#46400f','#181604']},
  {ten:'Bò Sữa',bac:0,goc:[3,6],sungL:'bo',canhL:'khong',hoa:16,ta:'Đốm đen đốm trắng, đeo chuông leng keng. Hiền nhất cả bầy.',
    than:'#fbf6f0',sang:'#ffffff',bung:'#ffd4d0',lua:'#3a302e',ngon:'#8a7a74',kem:'#ffffff',sung:'#e8cc9c',canhM:['#ffffff','#e0d8d0'],mat:['#8a5a3a','#43240f','#180c04']},
  {ten:'Mây Bông',bac:1,goc:[6,5],sungL:'trang',canhL:'may',hoa:0,dang:'may',hat:'sao',ta:'Ôm vào mềm như gối. Buồn thì có mưa nhỏ, vui thì trời hửng nắng.',
    than:'#cfe4fb',sang:'#eaf4ff',bung:'#ffffff',lua:'#a8c8f4',ngon:'#ffffff',kem:'#ffffff',sung:'#ffe08a',canhM:['#ffffff','#d4e8ff'],mat:['#7ab0ec','#2e5a9c','#0c1e3c']},
  {ten:'Cá Chép',bac:1,goc:[3,5],sungL:'nai',canhL:'vay',hoa:17,dang:'ca',hat:'sao',ta:'Con cá chép đã vượt Vũ Môn thành công, vẫn giữ cái đuôi làm kỷ niệm.',
    than:'#fff4ea',sang:'#ffffff',bung:'#ffffff',lua:'#f0442a',ngon:'#ffa05a',kem:'#fffaf4',sung:'#ffc23a',canhM:['#f0442a','#ffe0cc'],mat:['#d07a2e','#6a2c0c','#200c04']},
  {ten:'Giáp Gai',bac:1,goc:[0,3],sungL:'nhon',canhL:'khong',hoa:30,dang:'giap',hat:'lua',ta:'Trông hầm hố nhưng rất sợ sấm. Đuôi chuỳ vẫy là đổ hết đồ.',
    than:'#c8764a',sang:'#e49a62',bung:'#ffeccc',lua:'#7a3424',ngon:'#ffa04a',kem:'#ffe8c8',sung:'#f4dcb4',canhM:['#a0502e','#ffb870'],mat:['#e0a03a','#8a4a0c','#281204']},
  {ten:'Khổng Tước',bac:1,goc:[2,4],sungL:'nai',canhL:'long',hoa:20,dang:'cong',hat:'sao',ta:'Lúc nào vui là xoè đuôi khoe. Mà lúc nào cũng vui.',
    than:'#1f8aa8',sang:'#2fb4bc',bung:'#e8fff4',lua:'#1f5ac4',ngon:'#4fe0a8',kem:'#effff8',sung:'#ffd04a',canhM:['#1f6ac4','#5fe0b0'],mat:['#4ad0b0','#12606a','#042028']},
  {ten:'Bóng Đêm',bac:1,goc:[2,3],sungL:'nhon',canhL:'doi',hoa:21,hat:'set2',ta:'Đen tuyền viền tím, mắt sáng trong bóng tối. Thích chơi trốn tìm.',
    than:'#2c2438',sang:'#443858',bung:'#b8a4dc',lua:'#8a3af0',ngon:'#e06aff',kem:'#6a5a8c',sung:'#a45aff',canhM:['#2a2038','#8a3af0'],mat:['#e07aff','#7a1fd0','#1c0438']},
  {ten:'Đèn Lồng',bac:1,goc:[0,1],sungL:'den',canhL:'buom',hoa:22,hat:'lua',ta:'Trung thu dẫn đầu đám rước. Người ấm và sáng dịu suốt đêm.',
    than:'#f04a34',sang:'#ff7a4a',bung:'#fff0b8',lua:'#ffb01f',ngon:'#ffe48a',kem:'#fff0c4',sung:'#e8b03c',canhM:['#ff6a3a','#ffe48a'],mat:['#ffb43a','#a8480c','#300e04']},
  {ten:'Thạch Anh',bac:1,goc:[2,6],sungL:'pha',canhL:'pha',hoa:23,dang:'tinh',hat:'sao',ta:'Lưng mọc đầy tinh thể tím, càng lớn càng nhiều. Soi đèn vào thì lấp lánh.',
    than:'#a48ad8',sang:'#cbb4f4',bung:'#faf4ff',lua:'#6a3ab8',ngon:'#e0b4ff',kem:'#f8f2ff',sung:'#9a4af0',canhM:['#8a4ae0','#f0dcff'],mat:['#c08aff','#5a2aa8','#180838']},
  {ten:'Kỳ Lân',bac:2,goc:[1,6],sungL:'lan',canhL:'long',hoa:24,dang:'lan',hat:'sao',ta:'Đi qua đâu là nơi đó gặp may. Cả nhà tranh nhau vuốt ve.',
    than:'#f4f0ff',sang:'#ffffff',bung:'#ffffff',lua:'#ff9ad0',ngon:'#a8d8ff',kem:'#fff4fc',sung:'#ffd86a',canhM:['#ffffff','#ffd0ec'],mat:['#b08aff','#5a48b8','#181038']},
  {ten:'Cửu Vĩ',bac:2,goc:[3,1],sungL:'cao',canhL:'khong',hoa:25,dang:'cuuvi',hat:'lam',ta:'Chín cái đuôi, mỗi đuôi giữ một ngọn lửa xanh. Tinh nghịch có tiếng.',
    than:'#ff9a5a',sang:'#ffb87a',bung:'#fffaf0',lua:'#f4602e',ngon:'#fff0dc',kem:'#ffffff',sung:'#ff9a5a',canhM:['#ff8a4a','#fff0dc'],mat:['#4ab8f0','#145a9c','#04203c']},
  {ten:'Thanh Long',bac:2,goc:[4,5],sungL:'nai',canhL:'khong',hoa:26,dang:'xa',hat:'sao',ta:'Dòng dõi thần nước, cổ dài đuôi dài, vảy ngọc viền vàng. Gọi được mưa.',
    than:'#189a8a',sang:'#3cc8a8',bung:'#fff6d4',lua:'#0c5a8a',ngon:'#4ae0d0',kem:'#f0fff8',sung:'#ffd24a',canhM:['#0f7a80','#6af0dc'],mat:['#ffd04a','#9c6a0c','#2c1a04']},
  {ten:'Thần Tài',bac:2,goc:[0,3],sungL:'xu',canhL:'khong',hoa:27,hat:'xu',ta:'Áo đỏ in đồng tiền vàng. Người ta bảo nuôi bé này thì sổ thu chi luôn dương.',
    than:'#d8242e',sang:'#f04a3c',bung:'#ffe9a8',lua:'#ffb81f',ngon:'#ffe88a',kem:'#fff4d0',sung:'#ffc62e',canhM:['#d8242e','#ffd04a'],mat:['#e8a02e','#7a3a08','#241004']},
  {ten:'Âm Dương',bac:2,goc:[2,6],sungL:'trang',canhL:'long',hoa:28,hat:'sao',ta:'Nửa đen nửa trắng, lúc nghịch lúc ngoan. Hai nửa không bao giờ cãi nhau.',
    than:'#f8f8fc',sang:'#ffffff',bung:'#ffffff',lua:'#2a2a34',ngon:'#c8c8d8',kem:'#ffffff',sung:'#d8d8e4',canhM:['#22222c','#f4f4fa'],mat:['#8a8aa0','#34343f','#0c0c12']},
];
/* tài riêng của từng giống, cùng thứ tự GIONG. tu: tư thế; ds: các đợt hạt [hình, kiểu bay, tuỳ chọn] – xem tai.js; anh: màu ánh sáng loé */
export const TAI=[
  ['Mưa đá lửa','Khạc lửa rồi gọi đá nóng rơi quanh mình','phun',[['lua','phun',{}],['da','mua',{n:16,g:5}]],'#ff7a2a'],
  ['Bong bóng san hô','Thổi một vòng bong bóng biển bay lên trần','phun',[['bong','phun',{v:1.6,g:-.5,T:2,n:22}],['bong','xoan',{n:16}]],'#7ae4e0'],
  ['Gió lá non','Gọi gió cuốn lá xoay quanh phòng','xoay',[['la','xoan',{n:34}]],'#b4e85a'],
  ['Mưa hoa đào','Hoa đào rơi kín thảm như sáng mùng một','vui',[['hoa','mua',{n:40,g:.5}]],'#ffb4cc'],
  ['Bão tuyết','Vỗ cánh ra tuyết, mặt thảm mọc băng','bay',[['tuyet','mua',{n:36,g:.7}],['bang','tru',{n:9}]],'#c4ecff'],
  ['Ru ngủ','Rải trăng sao êm dịu, ai nhìn cũng buồn ngủ','bay',[['trang','bay',{n:9}],['sao','bay',{n:22}]],'#e0b4ff'],
  ['Sét giáng','Sấm chớp đánh xuống ba nhát liền','phun',[['set','giang',{n:7}],['sao','toa',{n:16}]],'#ffe85a'],
  ['Rèm cực quang','Kéo rèm sáng xanh tím phủ sau lưng','bay',[['dai','rem',{n:30}]],'#6af0c0'],
  ['Hoả vũ','Xoay một vòng, lông vũ cháy bay tứ phía','xoay',[['lua','xoan',{n:26}],['long','toa',{n:20}]],'#ffb42e'],
  ['Mưa sao băng','Sao băng rạch ngang trời rồi nổ tung','bay',[['bang2','chem',{n:12}],['sao','phao',{n:4}]],'#b49aff'],
  ['Hoàng kim giáng','Vàng thỏi từ trời rơi xuống, bụi vàng lấp lánh','phun',[['thoi','mua',{n:20,g:4}],['sao','toa',{n:20}]],'#ffe08a'],
  ['Cầu vồng','Bắc hẳn một chiếc cầu vồng ngang phòng','bay',[['mau','cau',{n:80}]],'#ffffff'],
  ['Mưa kẹo','Kẹo rơi lộp độp đủ màu','vui',[['keo','mua',{n:30,g:3}]],'#ffc4e4'],
  ['Bắn hạt','Phụt hạt dưa liên thanh','phun',[['hat','phun',{v:5,n:34,g:2,c:.8}],['duahau','phao',{n:3}]],'#ff7a7a'],
  ['Giọt mật','Mật ong toả ra từng ô lục giác','bay',[['mat','vong',{n:14}],['mat','bay',{n:14}]],'#ffd04a'],
  ['Mâm bánh Tết','Bánh chưng rơi xuống xếp quanh mình, pháo hoa nổ','vui',[['banh','mua',{n:12,g:4}],['sao','phao',{n:4}]],'#ff7a5a'],
  ['Khiên mai rùa','Dựng vòng khiên lục giác quanh thân','dung',[['khien','khien',{n:18}]],'#8af0c0'],
  ['Suối sữa','Sữa bắn thành vòi, ai cũng được uống','phun',[['sua','phun',{v:3,g:3,n:34}],['sua','vong',{n:16}]],'#ffffff'],
  ['Mây mưa','Gọi đám mây tới, mưa rào rồi nắng lên','bay',[['may','tran',{n:7}],['nuoc','mua',{n:40,g:5}]],'#cfe4ff'],
  ['Vượt Vũ Môn','Nhảy vọt qua sóng nước','nhay',[['nuoc','vong',{n:22}],['song','tru',{n:10}]],'#7ac4ff'],
  ['Địa chấn','Quật đuôi, gai đá trồi lên từ đất','nhay',[['gai','tru',{n:12}],['da','vong',{n:12}]],'#d89a5a'],
  ['Xoè đuôi công','Trăm con mắt lông công mở ra sau lưng','vui',[['congm','quat',{n:27}]],'#4ae0b0'],
  ['Phân thân bóng','Tan vào khói tím, dơi bay ra khắp phòng','xoay',[['khoi','toa',{n:20}],['doi','bay',{n:14}]],'#a45aff'],
  ['Thả đèn trời','Đèn lồng bay lên từng chiếc một','vui',[['den','bay',{n:13,T:3}]],'#ffb45a'],
  ['Hang thạch anh','Tinh thể tím mọc thành vòng, loé sáng','phun',[['pha','tru',{n:13}],['sao','bay',{n:14}]],'#d0a0ff'],
  ['Ban phước','Ánh sáng lành và những trái tim nhỏ','bay',[['tim','bay',{n:14}],['sao','xoan',{n:24}]],'#ffe0f4'],
  ['Hồ hoả','Chín ngọn lửa xanh bay vòng rồi hoá sao','xoay',[['lam','quay',{n:9}],['lam','toa',{n:16}]],'#5ac8ff'],
  ['Vòi rồng','Nước xoáy thành cột cao tới trần','xoay',[['nuoc','xoan',{n:60,R:.8}],['song','vong',{n:8}]],'#4ae0e8'],
  ['Mưa tiền','Tiền vàng rơi ào ào, thỏi vàng đầy thảm','vui',[['xu','mua',{n:40,g:3}],['thoi','tru',{n:8}]],'#ffe04a'],
  ['Thái cực','Vòng âm dương xoay dưới chân, đen trắng đổi chỗ','xoay',[['amduong','san',{n:1}],['den2','quay',{n:6}],['sao','quay',{n:6}]],'#ffffff'],
].map(([ten,ta,tu,ds,anh])=>({ten,ta,tu,ds,anh}));
/* phụ kiện: mỗi ô mặc một món. Bé con thừa hưởng món bố mẹ đang mặc, hoặc sinh ra kèm món mới (được thêm vào tủ đồ) */
export const O_PK={dau:'Đầu',mat:'Mặt',co:'Cổ',lung:'Lưng'};
export const PK={
  nonla:{o:'dau',ten:'Nón lá'},vuongmien:{o:'dau',ten:'Vương miện'},phuthuy:{o:'dau',ten:'Mũ phù thuỷ'},vonghoa:{o:'dau',ten:'Vòng hoa'},sinhnhat:{o:'dau',ten:'Mũ sinh nhật'},len:{o:'dau',ten:'Mũ len'},
  kinhram:{o:'mat',ten:'Kính râm'},kinhtron:{o:'mat',ten:'Kính cận'},kinhtim:{o:'mat',ten:'Kính trái tim'},
  khan:{o:'co',ten:'Khăn len'},chuong:{o:'co',ten:'Chuông vàng'},no:{o:'co',ten:'Nơ đỏ'},ngoctrai:{o:'co',ten:'Vòng ngọc trai'},
  balo:{o:'lung',ten:'Ba lô'},aochoang:{o:'lung',ten:'Áo choàng'},tuitien:{o:'lung',ten:'Túi tiền vàng'}};
/* cặp hệ → [giống hay ra (thường), giống hiếm]; chia đều trong mỗi nhóm theo LE */
const CAP={'01':[[2,3,14],[23,8]],'02':[[5,14,0],[6,23]],'03':[[0,13,17],[20,23]],'04':[[2,14,15],[7,20]],'05':[[1,14,16],[6,19]],'06':[[17,2,4],[18,8]],
  '12':[[5,12,3],[9,24]],'13':[[3,0,13],[8,23]],'14':[[3,13,2],[21,7]],'15':[[12,1,5],[9,19]],'16':[[3,12,17],[18,24]],
  '23':[[0,5,13],[22,6]],'24':[[5,2,15],[21,7]],'25':[[5,16,12],[9,22]],'26':[[4,5,17],[24,22]],
  '34':[[13,15,0],[20,8]],'35':[[17,1,0],[19,6]],'36':[[17,4,13],[19,20]],'45':[[16,1,2],[21,18]],'46':[[15,4,16],[7,21]],'56':[[4,16,12],[18,9]]};
/* cực hiếm: cặp nào cũng có Hoàng Kim, Thần Tài; hai bên đều là rồng lai thì thêm Cầu Vồng và một giống riêng theo cặp hệ */
const LE=[[.38,.25,.14],[.13,.07]],CUC=[10,28],CUC1=.015,CUC2=.025,CHI_LAI=new Set([11,25,26,27,29]),RIENG=.05,rieng=(x,y)=>[25,26,27,29][(x*3+y*3)%4===0?0:(x+y)%4];
/* nhịp chơi Minh Lê chốt: 2–3 ngày một giống mới. NGAY_NO: số ngày ấp theo độ hiếm; HEN: trùng mấy lần thì lần sau chắc chắn ra giống mới */
export const NGAY_NO=[1,1,2],HEN=1,GIA_CANH=30;
/* năm tuổi, tính bằng điểm lớn (chăm và ghi sổ đủ là 8 điểm/ngày: 3 ngày, 10 ngày, 1 tháng, 2 tháng); từ tuổi Nhỏ là ghép đôi được */
export const TUOI=['Rất nhỏ','Nhỏ','Nhỡ','Thiếu niên','Trưởng thành'],MOC=[0,24,80,240,480,640],DU_LON=MOC[1];
/* cách kiếm Ngọc Rồng: [mã, tên, số ngọc, nhịp]. Bốn việc thường ngày cộng lại tối đa 8 ngọc/ngày; tiêu nhiều không bị trừ */
export const KIEM=[['mo','Mở app mỗi ngày',3,'ngày'],['dau','Thắng trận đấu tiếng Anh',1,'trận',10],['ghi','Ghi giao dịch đầu tiên',3,'ngày'],['them','Ghi thêm giao dịch',1,'ngày',2],['cham','Chăm rồng đủ 4 việc',2,'ngày'],['chuoi','Ghi sổ đủ 7 ngày liền',10,'7 ngày'],['gop','Góp tiết kiệm',5,'tuần'],['luong','Nhận lương',20,'tháng'],['nganh','Cả tháng trong ngân sách',20,'tháng']];
const heCua=c=>c.g===undefined?[c.m,c.m]:GIONG[c.g].goc;

/* a, b: {m: mã, g: giống (không có = bé gốc)}. coRoi: tập giống đã có; xui: số lần liên tiếp không ra giống mới. Trả về [[giống, xác suất]] từ cao xuống thấp */
export function tiLe(a,b,coRoi=new Set(),xui=0,bui=false){
  const p=GIONG.map(()=>0),haiLai=a.g!==undefined&&b.g!==undefined,cuc=haiLai?CUC2:CUC1,con=1-2*cuc-(haiLai?.04+RIENG:0);CUC.forEach(g=>p[g]+=cuc);if(haiLai)p[11]+=.04;
  for(const x of heCua(a))for(const y of heCua(b)){if(haiLai)p[rieng(x,y)]+=RIENG/4;
    if(x===y){const r=[a,b].filter(c=>c.g!==undefined&&GIONG[c.g].bac<2).map(c=>c.g);   /* trùng hệ: con giống bố hoặc mẹ */
      if(r.length)r.forEach(g=>p[g]+=con/4/r.length);else p[HAI[x]]+=con/4;continue;}
    CAP[x<y?''+x+y:''+y+x].forEach((ds,n)=>ds.forEach((g,i)=>p[g]+=con/4*LE[n][i]/.97));}
  if(xui>=HEN&&coRoi.size<GIONG.length){let s=0;
    /* cặp này hết giống lạ thì mở ra mọi giống chưa có (giống riêng của rồng lai vẫn cần cả hai bên là rồng lai, trừ khi chỉ còn chúng) */
    if(!p.some((v,g)=>v>0&&!coRoi.has(g))){const con=GIONG.map((_,g)=>g).filter(g=>!coRoi.has(g)),ds=haiLai?con:con.filter(g=>!CHI_LAI.has(g));(ds.length?ds:con).forEach(g=>p[g]=[1,.5,.2][GIONG[g].bac]);}
    p.forEach((v,g)=>{if(coRoi.has(g))p[g]=0;else s+=v;});p.forEach((v,g)=>p[g]=v/s);}
  if(bui){let s=0;p.forEach((v,g)=>s+=p[g]=v*(GIONG[g].bac?2:1));p.forEach((v,g)=>p[g]=v/s);}   /* bụi sao: giống hiếm và cực hiếm dễ ra gấp đôi */
  return p.map((v,g)=>[g,v]).filter(q=>q[1]>0).sort((q,r)=>r[1]-q[1]);
}
const HAI=[0,3,5,0,2,1,4];   /* hai bên cùng một hệ gốc mà không ai là giống thường: ra giống gần hệ đó nhất */
const so=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>'#'+a.map(v=>Math.round(Math.min(255,Math.max(0,v))).toString(16).padStart(2,'0')).join('');
export const pha=(a,b,t)=>{const x=so(a),y=so(b);return hex(x.map((v,i)=>v+(y[i]-v)*t));};

/* sinh một bé con. A, B: {m, g, mm: bảng màu đầy đủ của bố mẹ}; ngau: hàm ngẫu nhiên 0..1 */
export function laiGiong(A,B,coRoi,xui,ngau=Math.random,bui=false){
  let r=ngau(),g=0;const t=tiLe(A,B,coRoi,xui,bui);g=t[t.length-1][0];for(const [k,p] of t){if((r-=p)<0){g=k;break;}}
  const G=GIONG[g],tu=(ten,goc)=>{const x=ngau();const c=x<.20?A:x<.40?B:null,v=c&&c.mm[ten];return v&&v!==goc&&v!=='khong'?[v,c.m]:[goc,-1];};
  const [sungL,tuS]=tu('sungL',G.sungL),[canhL,tuC]=tu('canhL',G.canhL),k=ngau()<.5?A:B;
  /* màu: giữ chất của giống, ngả về màu pha của bố mẹ; vàng kim và cầu vồng ngả rất ít */
  const l=G.bac===2?.08:.24,d={};for(const n of ['than','sang','lua','ngon'])d[n]=G.hoa===28||G.hoa===16||G.hoa===17?G[n]:pha(G[n],pha(A.mm[n],B.mm[n],.35+.3*ngau()),l*(n==='lua'||n==='ngon'?.7:G.bac?.75:1));
  /* phụ kiện: từng ô, thừa hưởng của bố hoặc mẹ (35% mỗi bên), không thì có 14% sinh ra kèm một món bất kỳ */
  const pk={},moi=[];for(const o in O_PK){const x=ngau(),c=x<.35?A.pk?.[o]:x<.70?B.pk?.[o]:null;if(c)pk[o]=c;else if(ngau()<.14){const ds=Object.keys(PK).filter(k=>PK[k].o===o);pk[o]=ds[Math.floor(ngau()*ds.length)%ds.length];moi.push(pk[o]);}}
  if(G.ten==='Bò Sữa'&&!pk.co)pk.co='chuong';
  return {g,pk,moi,bm:[A.m,B.m],sungL,canhL,tuS,tuC,kieu:k.mm.kieu??k.m,tuK:k.m,mau:d};
}
/* bảng màu đầy đủ của một bé lai để đưa vào MAU */
export const bangMau=c=>({...GIONG[c.g],tai:c.g,...c.mau,sungL:c.sungL,canhL:c.canhL,kieu:c.kieu});
