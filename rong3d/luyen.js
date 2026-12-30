/* Bài luyện tiếng Anh công sở ngoài từ vựng, dùng trong trận đấu (cách ra câu: hoc.js). Mỗi dòng một câu.
   CHỈ THÊM DÒNG Ở CUỐI mỗi phần, không chèn giữa, không xoá: sổ nhớ ghi câu theo số thứ tự (#c12 là câu thứ 12 của phần c). */

/* c: cụm từ đi với nhau. câu có ~ | đúng | ba từ sai | nghĩa của cụm */
const CUM=`
We need to ~ a decision by Friday.|make|do,put,give|make a decision: đưa ra quyết định
Could you ~ me a favor and print this?|do|make,take,give|do someone a favor: giúp ai một việc
Let's ~ a short break and come back at ten.|take|make,do,put|take a break: nghỉ giải lao
I'd like to ~ an appointment with Dr. Lee.|make|do,build,put|make an appointment: đặt lịch hẹn
She will ~ a presentation to the board tomorrow.|give|do,say,tell|give a presentation: thuyết trình
Please ~ attention to the last column.|pay|make,do,put|pay attention to: chú ý đến
Who will ~ notes during the meeting?|take|do,put,give|take notes: ghi chép
We ~ business with three Japanese companies.|do|make,take,play|do business with: làm ăn với
He ~ a mistake in the invoice.|made|did,took,put|make a mistake: mắc lỗi
Let's ~ in touch after the conference.|keep|hold,make,do|keep in touch: giữ liên lạc
The team managed to ~ the deadline.|meet|arrive,touch,come|meet a deadline: kịp hạn chót
I'm afraid we will ~ the deadline by two days.|miss|lose,fail,drop|miss a deadline: trễ hạn
Can you ~ me a hand with these boxes?|give|do,make,take|give someone a hand: giúp ai một tay
We ~ an agreement after two hours of talks.|reached|arrived,came,went|reach an agreement: đạt được thỏa thuận
I need to ~ a phone call before lunch.|make|do,take out,say|make a phone call: gọi điện
The company will ~ a profit this year.|make|do,win,get up|make a profit: có lãi
She ~ responsibility for the error.|took|did,made,had been|take responsibility for: nhận trách nhiệm
Please ~ the form and return it to HR.|fill in|fill down,write up to,put in|fill in a form: điền mẫu đơn
We should ~ advantage of the lower price.|take|make,do,have|take advantage of: tận dụng
Let me ~ you an example.|give|say,do,tell to|give an example: đưa ví dụ
They ~ a lot of money on advertising.|spend|pay out for,use up to,cost|spend money on: chi tiền vào
You did a great ~ on this report.|job|work out,effort of,task on|do a great job: làm rất tốt
We have to ~ our costs this quarter.|cut|drop off,break,fall|cut costs: cắt giảm chi phí
The new rule will ~ effect in July.|take|make,have been,do|take effect: có hiệu lực
Our sales team ~ its target last month.|hit|knocked,beat up,kicked|hit a target: đạt chỉ tiêu
Could you ~ an eye on my laptop for a minute?|keep|take,put,make|keep an eye on: để mắt đến
I'll ~ it into account when I plan the budget.|take|make,do,give|take into account: tính đến
They ~ a meeting every Monday morning.|hold|do,put,catch|hold a meeting: tổ chức cuộc họp
He ~ a complaint about the late delivery.|made|did,said,told|make a complaint: khiếu nại
We want to ~ a good impression on the client.|make|do,take,leave out|make a good impression: gây ấn tượng tốt
She ~ the job because the pay was too low.|turned down|turned off,put down,took off|turn down a job: từ chối công việc
He is ~ charge of the new project.|in|on,at,by|be in charge of: phụ trách
Prices are ~ to change without notice.|subject|object,open up,ready for|subject to change: có thể thay đổi
Thank you for your quick ~.|response|return back,answering,speak|quick response: phản hồi nhanh
I have a ~ schedule today, back-to-back meetings.|tight|narrow,strong,close|tight schedule: lịch kín
We face ~ competition from bigger companies.|tough|hardly,big size,thick|tough competition: cạnh tranh gay gắt
The two firms ~ a contract last week.|signed|wrote on,marked,named|sign a contract: ký hợp đồng
Let's ~ the ball rolling on this project.|get|do,put,bring up|get the ball rolling: bắt tay vào việc
We need to ~ the problem before it gets worse.|solve|answer to,repair up,finish off|solve a problem: giải quyết vấn đề
They ~ a survey of 500 customers.|conducted|made up,acted,played|conduct a survey: tiến hành khảo sát
I'd like to ~ an order for 200 chairs.|place|put on,set up,lay|place an order: đặt hàng
We ~ progress every week.|make|do,go,have done|make progress: có tiến bộ
Please ~ your voice down, she's on the phone.|keep|do,make,hold on|keep your voice down: nói nhỏ lại
He ~ his job when the factory closed.|lost|missed,forgot,dropped|lose a job: mất việc
We must ~ priority to safety.|give|make,do,pay|give priority to: ưu tiên
I'm ~ forward to meeting you.|looking|seeing,watching,going|look forward to: mong chờ
You can ~ on me to finish it today.|count|number,calculate,sum|count on: tin tưởng, trông cậy vào
Can we ~ the meeting forward to Tuesday?|bring|take out,make,lead|bring forward: dời sớm lên
The flight was ~ off because of fog.|called|told,said,spoken|call off: hủy
We ~ up with a better idea in the end.|came|went,got,made|come up with: nghĩ ra
Please ~ sure the door is locked.|make|do,take,have|make sure: bảo đảm
Business is ~ up again after a slow winter.|picking|taking,getting on,putting|pick up: khởi sắc trở lại
The two reports don't ~ up, one number is wrong.|add|plus,count,sum|add up: khớp, hợp lý
He ~ in his notice and will leave in May.|handed|armed,passed on,threw|hand in your notice: nộp đơn nghỉ việc
Can you ~ me through the process step by step?|walk|run into,go,step|walk someone through: hướng dẫn từng bước
I'll ~ up the room for the workshop.|set|sit,lay,stand|set up: chuẩn bị, sắp đặt
The machine ~ down in the middle of the day.|broke|crashed on,stopped,cut|break down: bị hỏng
We ~ into some technical problems.|ran|came,did,made|run into problems: gặp trục trặc
She ~ over the company from her father.|took|made,did,gave|take over: tiếp quản
Let's ~ to the point, we have ten minutes.|get|make,do,reach up|get to the point: đi thẳng vào vấn đề`;

/* g: ngữ pháp (thì, giới từ, dạng từ). câu có ~ | đúng | ba lựa chọn sai | vì sao */
const NGU=`
The meeting starts ~ nine o'clock.|at|on,in,to|Giờ cụ thể dùng at.
The report is due ~ Friday.|on|at,in,to|Thứ và ngày dùng on.
Our office opened ~ 2015.|in|on,at,by|Năm, tháng, mùa dùng in.
Please send it ~ the end of the day.|by|until,in,since|by là hạn chót, chậm nhất là lúc đó.
She has worked here ~ 2019.|since|for,from,during|since đi với mốc bắt đầu, câu dùng hiện tại hoàn thành.
I have worked here ~ five years.|for|since,during,from|for đi với một khoảng thời gian.
I ~ the file yesterday.|sent|have sent,send,was send|yesterday là thời điểm đã qua, dùng quá khứ đơn.
We ~ the contract yet.|haven't signed|didn't signed,don't sign,aren't signing|yet đi với hiện tại hoàn thành.
She ~ to a client right now.|is talking|talks,talked,has talk|right now dùng hiện tại tiếp diễn.
He usually ~ at seven.|arrives|arrive,is arrive,arriving|Thói quen dùng hiện tại đơn, he thêm s.
If it rains, we ~ the event inside.|will hold|would held,held,holding|Câu điều kiện loại 1: if + hiện tại, will + động từ.
If I ~ you, I would accept the offer.|were|am,will be,have been|Lời khuyên giả định: If I were you, I would...
The invoice ~ last week.|was paid|paid,is paying,has pay|Hóa đơn được trả nên dùng bị động, quá khứ.
The new office ~ next month.|will be opened|will opened,opens by,is open yesterday|Bị động ở tương lai: will be + quá khứ phân từ.
I look forward to ~ from you.|hearing|hear,heard,be hear|look forward to đi với V-ing.
Thank you for ~ so quickly.|replying|reply,to reply,replied|Sau giới từ for dùng V-ing.
We decided ~ the launch.|to delay|delaying,delay,delayed|decide đi với to + động từ.
Would you mind ~ the window?|closing|to close,close,closed|Would you mind đi với V-ing.
I suggest ~ a second supplier.|finding|to find,find to,found|suggest đi với V-ing.
She wants me ~ the figures.|to check|check,checking,checked|want + ai + to + động từ.
My boss let me ~ early.|leave|to leave,leaving,left|let + ai + động từ nguyên mẫu, không có to.
This year's results are ~ than last year's.|better|gooder,more good,best|So sánh hơn của good là better.
This is the ~ report I have ever read.|most useful|more useful,usefullest,useful|So sánh nhất với tính từ dài: the most + tính từ.
The new printer is ~ than the old one.|faster|more fast,fastest,fast|Tính từ ngắn thêm -er.
There isn't ~ time left.|much|many,few,a lot|time không đếm được nên dùng much.
How ~ people will attend?|many|much,more,lot|people đếm được nên dùng many.
Could you give me some ~?|advice|advices,an advice,advise|advice không đếm được, không thêm s.
We don't have enough ~ about them.|information|informations,an information,inform|information không đếm được, không thêm s.
The equipment ~ new.|is|are,have,were being|equipment không đếm được, đi với is.
Everyone in the team ~ the plan.|knows|know,are knowing,have know|everyone đi với động từ số ít.
Neither of the managers ~ available today.|is|be,am,being|neither of trong văn viết đi với động từ số ít.
She speaks English very ~.|well|good,goodly,nice|Bổ nghĩa cho động từ thì dùng trạng từ: well.
Please read the contract ~.|carefully|careful,care,more careful|Bổ nghĩa cho read thì dùng trạng từ carefully.
The team worked ~ to finish on time.|hard|hardly,harder than,hardness|work hard là làm chăm; hardly nghĩa là hầu như không.
I'm interested ~ the marketing job.|in|on,at,for|interested in: quan tâm đến.
He is responsible ~ hiring new staff.|for|of,to,with|responsible for: chịu trách nhiệm về.
Are you familiar ~ this software?|with|to,about,on|familiar with: quen thuộc với.
We are satisfied ~ the result.|with|for,on,to|satisfied with: hài lòng với.
It depends ~ the price.|on|of,to,with|depend on: tùy thuộc vào.
I agree ~ you on this point.|with|to,for,at|agree with + người.
She apologized ~ being late.|for|about to,of,on|apologize for + V-ing.
Let's discuss ~.|the budget|about the budget,on the budget,to the budget|discuss không đi với about.
Please contact ~ if you need help.|me|to me,with me,for me|contact không cần giới từ.
I'll call you when I ~ at the airport.|arrive|will arrive,arrived,arriving|Sau when nói về tương lai dùng hiện tại đơn.
We have to wait ~ the manager comes back.|until|by,since,during|until: cho đến khi.
~ the bad weather, the delivery arrived on time.|Despite|Although,Because,Even|despite + danh từ; although + cả câu.
~ he was tired, he finished the report.|Although|Despite,In spite of,Because of|although + cả câu có chủ ngữ và động từ.
The trip was canceled ~ the storm.|because of|because,although,so that|because of + danh từ; because + cả câu.
The man ~ runs the shop is my uncle.|who|which,whose,what|Chỉ người dùng who.
The laptop ~ I bought last week is broken.|that|who,what,whose|Chỉ vật dùng that hoặc which.
You ~ smoke in the office. It's forbidden.|mustn't|don't have to,needn't,may|mustn't: cấm; don't have to: không cần.
You ~ wear a tie. It's optional.|don't have to|mustn't,can't,shouldn't have|don't have to: không bắt buộc.
~ I use your phone, please?|May|Have,Do,Am|May I...? là cách xin phép lịch sự.
By the time we arrived, the meeting ~.|had started|has started,starts,will start|Việc xảy ra trước một việc quá khứ khác dùng had + quá khứ phân từ.
I ~ dinner when the client called.|was having|have had,am having,had have|Việc đang diễn ra ở quá khứ dùng was + V-ing.
I'm used to ~ under pressure.|working|work,worked,be work|be used to + V-ing: quen với việc gì.
We used to ~ paper forms, but now everything is online.|use|using,used,be using|used to + động từ: trước đây thường làm.
He asked me where ~.|the file was|was the file,is the file,the file is it|Câu hỏi gián tiếp không đảo động từ lên trước.
Could you tell me what time ~?|it starts|does it start,starts it,is it start|Câu hỏi lồng trong câu khác không đảo.
There are ~ mistakes than before.|fewer|less than,littler,least|Danh từ đếm được dùng fewer.
She has ~ experience in sales.|a lot of|many,a few,several|experience (kinh nghiệm) không đếm được, dùng a lot of.
I'll have the report ~ by noon.|finished|finishing,finish,finishes|have + vật + quá khứ phân từ: làm cho xong việc gì.
Both the price ~ the quality are good.|and|or,but,nor|both ... and ...: cả ... lẫn ...
You can pay either by card ~ in cash.|or|and,nor,but|either ... or ...: hoặc ... hoặc ...
We need ~ hour to finish.|an|a,the an,some|hour bắt đầu bằng âm nguyên âm nên dùng an.
She works for ~ university in Hanoi.|a|an,many,some of|university đọc bắt đầu bằng âm y nên dùng a.`;

/* s: tìm từ sai. câu có [sai>đúng], để trống phần đúng nếu phải bỏ hẳn từ đó | vì sao */
const SUA=`
She [work>works] in the sales department.|Chủ ngữ she, động từ hiện tại thêm s.
I have [send>sent] you the file.|have đi với quá khứ phân từ: sent.
We [was>were] in a meeting all morning.|we đi với were.
Thank you for [help>helping] me with the slides.|Sau for dùng V-ing.
He [don't>doesn't] agree with the plan.|he đi với doesn't.
I [am>] agree with the new terms.|agree là động từ, không dùng thêm am: I agree.
There [is>are] three people waiting outside.|three people là số nhiều, dùng are.
The meeting is [in>on] Monday.|Thứ trong tuần dùng on.
Yesterday I [go>went] to the bank.|Yesterday dùng quá khứ: went.
We need more [informations>information] about the client.|information không đếm được, không thêm s.
She is the [most>more] experienced of the two managers.|So sánh hai người dùng more.
This report is [more>much] longer than the last one.|longer đã là so sánh hơn, không thêm more. Muốn nhấn mạnh thì dùng much.
I look forward to [meet>meeting] you.|look forward to đi với V-ing.
He [has>had] a meeting yesterday afternoon.|yesterday dùng quá khứ: had.
Can you [to>] send me the address?|Sau can không có to.
My [colleague's>colleagues] are very friendly.|Số nhiều chỉ thêm s, không có dấu phẩy trên.
We didn't [received>receive] your payment.|Sau didn't dùng động từ nguyên mẫu.
The prices [has>have] gone up again.|prices số nhiều, dùng have.
I'm writing [for>to] ask about your products.|Chỉ mục đích dùng to + động từ.
She has been here [since>for] three hours.|three hours là khoảng thời gian, dùng for.
Everyone [are>is] ready for the interview.|everyone đi với is.
He speaks English very [good>well].|Bổ nghĩa cho speaks dùng trạng từ well.
I will call you when I [will>] arrive.|Sau when nói về tương lai không dùng will, nói when I arrive.
You should [to>] check the numbers twice.|Sau should không có to.
How [much>many] copies do you need?|copies đếm được, dùng many.
The boss wants [that>us] to finish today.|want + ai + to + động từ.
We are [interesting>interested] in your offer.|Người cảm thấy quan tâm: interested. Vật gây hứng thú: interesting.
The training was very [bored>boring].|Việc gây chán: boring. Người thấy chán: bored.
I suggest [take>taking] a taxi.|suggest đi với V-ing: I suggest taking a taxi.
Please [explains>explain] the problem to me.|Câu yêu cầu bắt đầu bằng động từ nguyên mẫu.
He is one of our best [engineer>engineers].|one of the + danh từ số nhiều.
The letter was [wrote>written] by the director.|Bị động dùng quá khứ phân từ: written.
We [have>] met the client last Tuesday.|last Tuesday là lúc đã qua, không dùng have met. Nói: We met the client last Tuesday.
Our new office is close [with>to] the station.|close to: gần với.
She asked me [that>if] I could work on Saturday.|Hỏi có hay không thì thuật lại bằng if.
The new rules [was>were] announced today.|rules là số nhiều, dùng were.
I haven't finished [already>yet].|Câu phủ định dùng yet ở cuối.
Let's [meeting>meet] at three o'clock.|Sau let's dùng động từ nguyên mẫu.
We must reduce [ours>our] costs.|Trước danh từ dùng our.
This is a very [importance>important] client.|Trước danh từ client cần tính từ: important.
The [grow>growth] of the company is amazing.|Sau the cần danh từ: growth.
Sales have increased [significant>significantly].|Bổ nghĩa cho increased dùng trạng từ significantly.
If I [will>] see her, I will tell her.|Sau if nói về tương lai không dùng will.
Your order will [is>be] shipped tomorrow.|Sau will là be.
Both of the printers [is>are] broken.|both đi với are.`;

/* x: xếp từ thành câu. nghĩa tiếng Việt | các mảnh theo đúng thứ tự, cách nhau / | thứ tự khác cũng đúng (không bắt buộc) */
const XEP=`
Bạn có thể gửi tôi báo cáo trước trưa không?|Could you / send me / the report / before noon?
Tôi xin lỗi vì trả lời muộn.|I'm sorry / for / the late / reply.
Chúng ta hãy dời cuộc họp sang thứ Sáu.|Let's / move / the meeting / to Friday.
Tôi đang mong được gặp bạn.|I'm / looking forward / to / meeting you.
Hạn chót của dự án này là khi nào?|When / is / the deadline / for this project?
Chúng tôi vẫn chưa nhận được thanh toán của bạn.|We / haven't received / your payment / yet.
Cô ấy phụ trách bộ phận bán hàng.|She / is in charge of / the sales / department.
Bạn có phiền nói chậm lại không?|Would you / mind / speaking / more slowly?
Doanh số đã tăng mười phần trăm trong năm nay.|Sales / have increased / by ten percent / this year.
Tôi sẽ phản hồi bạn sớm nhất có thể.|I'll / get back to you / as soon as / possible.
Vui lòng cho tôi biết nếu bạn có câu hỏi.|Please / let me know / if you have / any questions.
Cuộc họp đã bị hủy vì cơn bão.|The meeting / was canceled / because of / the storm.
Tôi muốn đặt lịch hẹn với quản lý.|I'd like / to make / an appointment / with the manager.
Chúng ta cần giảm chi phí trong quý này.|We / need to / cut costs / this quarter.
Bạn có thể giúp tôi một tay với máy in không?|Can you / give me a hand / with / the printer?
Anh ấy đã làm việc ở đây được mười năm.|He / has worked / here / for ten years.
Tôi e rằng tôi không đồng ý với kế hoạch đó.|I'm afraid / I don't / agree with / that plan.
Báo cáo phải xong trước thứ Hai.|The report / must be / finished / by Monday.
Phòng họp ở tầng ba.|The meeting room / is / on / the third floor.
Bạn có thể giải thích điểm này lần nữa không?|Could you / explain / this point / again?
Chúng tôi quyết định thuê hai nhân viên mới.|We / decided / to hire / two new employees.
Tôi viết thư để hỏi về sản phẩm của bạn.|I'm writing / to ask / about / your products.
Giá này đã gồm thuế chưa?|Does / this price / include / tax?
Cảm ơn bạn đã dành thời gian hôm nay.|Thank you / for / your time / today.
Tôi có thể nghỉ thứ Sáu tới được không?|Could I / take / next Friday / off?|Could I / take / off / next Friday?
Khách hàng muốn đổi thiết kế.|The client / wants / to change / the design.
Nếu bạn cần giúp, hãy gọi cho tôi.|If / you need help, / please / call me.
Máy tính này nhanh hơn máy cũ.|This computer / is / faster than / the old one.
Đây là chuyến công tác đầu tiên của tôi.|This / is / my first / business trip.
Tệp bạn gửi không mở được.|The file / you sent / doesn't / open.
Ai sẽ thuyết trình ngày mai?|Who / is going to / give the presentation / tomorrow?
Chúng tôi sẽ giảm giá nếu bạn đặt thêm.|We'll / give you a discount / if you / order more.|If you / order more. / We'll / give you a discount
Tôi chưa bao giờ làm việc với đội đó.|I / have never / worked with / that team.
Hãy đảm bảo mọi người đều có bản sao.|Please / make sure / everyone / has a copy.
Bạn có thể cho tôi biết phòng nhân sự ở đâu không?|Could you / tell me / where / the HR office is?
Chuyến bay của tôi bị trễ hai tiếng.|My flight / was / delayed / by two hours.
Chúng ta sắp hết giấy in.|We / are running / out of / printer paper.
Cô ấy từ chối công việc vì lương thấp.|She / turned down / the job / because of the low salary.
Tôi quen làm việc dưới áp lực.|I'm / used to / working / under pressure.
Hợp đồng sẽ hết hạn vào cuối tháng này.|The contract / will expire / at the end / of this month.
Bạn nên kiểm tra số liệu trước khi gửi.|You / should check / the numbers / before sending.
Tôi vừa gửi cho bạn bản nháp.|I've / just / sent you / the draft.
Chúng ta hãy bắt đầu với mục đầu tiên.|Let's / start with / the first item / on the agenda.
Ngân sách nhỏ hơn chúng tôi mong đợi.|The budget / is / smaller than / we expected.
Tôi có thể nói chuyện với bạn một phút không?|Can I / talk / to you / for a minute?`;

/* d: đọc rồi trả lời. đoạn đọc | câu hỏi | đúng | ba câu sai cách nhau ; | vì sao. Đoạn là = thì dùng lại đoạn của dòng trên */
const DOC=`
Hi team, the client meeting has moved from Tuesday to Thursday at 2 p.m. The room is the same. Please bring your laptops. Anna|When is the meeting now?|Thursday at 2 p.m.|Tuesday at 2 p.m.;Thursday morning;Next Tuesday|moved from Tuesday to Thursday: dời từ thứ Ba sang thứ Năm.
=|What has not changed?|The room|The day;The team;The client|The room is the same: phòng vẫn như cũ.
Dear Mr. Tran, we have received your order of 50 desks. Unfortunately, only 30 are in stock. The other 20 will arrive next week. Would you like us to send them together? Best regards, Mark|What is the problem?|Some desks are not available yet|The desks are broken;The price has gone up;The order was lost|only 30 are in stock: chỉ có sẵn 30 cái.
=|What does Mark want to know?|If he should send all the desks at once|If Mr. Tran wants a refund;How many desks to order;Where the office is|send them together: gửi chung một lần.
Hello Linh, thank you for coming to the interview last Friday. We were impressed and would like to offer you the job. Please reply by 5 June if you accept. Kate, HR|Why is Kate writing?|To offer Linh a job|To invite Linh to an interview;To reject Linh;To change the interview date|would like to offer you the job: muốn mời bạn nhận việc.
=|What should Linh do?|Answer before the deadline|Send a CV;Come on Friday;Call the manager|reply by 5 June: trả lời chậm nhất ngày 5 tháng 6.
Notice: The elevator will be out of service on Saturday from 8 a.m. to noon for maintenance. Please use the stairs. We are sorry for the inconvenience.|Why can't people use the elevator?|It is being checked and repaired|It is full;The building is closed;There is a fire|for maintenance: để bảo trì.
=|When can people use it again?|Saturday afternoon|Saturday at 8 a.m.;Friday night only;Next month|from 8 a.m. to noon: đến trưa là xong.
Hi Sam, I'm stuck in traffic and will be about 20 minutes late. Could you start the presentation without me? The slides are in the shared folder. Thanks, Joe|What does Joe ask Sam to do?|Begin the presentation|Wait for him;Cancel the meeting;Send the slides to him|start the presentation without me: bắt đầu mà không cần chờ tôi.
=|Where are the slides?|In the shared folder|In Joe's car;On Sam's desk;In an email|in the shared folder: trong thư mục dùng chung.
Dear customer, your invoice of $240 was due on 1 March. We have not received your payment. If you have already paid, please ignore this message. Accounts Department|What is this message?|A payment reminder|A thank-you note;A job offer;A new price list|due on 1 March, chưa nhận được tiền: đây là thư nhắc thanh toán.
=|What if the customer has already paid?|They don't need to do anything|They must pay again;They should call the bank;They get $240 back|please ignore this message: hãy bỏ qua tin này.
Hi all, from Monday the office opens at 8:30 instead of 9:00. We will also close half an hour earlier. The lunch break stays the same. Mai|What will change?|Opening and closing times|The lunch break;The office address;The number of working days|instead of 9:00 và close half an hour earlier: cả giờ mở và giờ đóng đổi.
=|If the office used to close at 6:00, when will it close?|5:30|6:30;5:00;6:00|half an hour earlier: sớm hơn nửa tiếng.
Dear Ms. Pham, I am sorry about the damaged printer you received. We will send a new one tomorrow, free of charge. You do not need to return the old one. Paul|What will Paul do?|Replace the printer|Repair the old printer;Give a discount;Collect the old printer|send a new one: gửi máy mới thay thế.
=|How much will the new printer cost?|Nothing|Half price;The full price;The delivery fee|free of charge: miễn phí.
Hi Tom, great work on the sales report. Two small things: the chart on page 3 has the wrong year, and the summary is too long. Can you fix them by tomorrow? Rosa|What does Rosa think of the report?|It is good but needs small changes|It is terrible;It is perfect;It is too short|great work, two small things: làm tốt, chỉ cần sửa hai chỗ nhỏ.
=|What is wrong on page 3?|The year on the chart|The sales total;The summary;The page number|the chart on page 3 has the wrong year: biểu đồ ghi sai năm.
To all staff: please do not open emails from "IT-Help" asking for your password. They are fake. Our IT team will never ask for it. If you opened one, call extension 105 now.|What is the message about?|Fake emails|New passwords;A broken phone;An IT job|They are fake: đó là thư giả mạo.
=|Who should call extension 105?|People who opened the email|Everyone;New staff only;People without a password|If you opened one: nếu bạn đã mở thư đó.
Hi Nam, your trip to Singapore is booked. You fly on 10 May at 7 a.m. and return on 13 May. The hotel includes breakfast. Keep all receipts for other meals. Lucy|What will Nam need to pay for first?|Lunch and dinner|Breakfast;The flight;The hotel|Breakfast đã gồm trong giá phòng; giữ hóa đơn các bữa khác để được hoàn tiền.
=|How many nights is the trip?|Three|Two;Four;Ten|Từ ngày 10 đến ngày 13 là ba đêm.
Dear Mr. Brown, thank you for your quote. Your price is higher than we expected. If you can offer 10% off, we are ready to sign this week. Regards, Hoa|What does Hoa want?|A lower price|A faster delivery;A longer contract;A different product|10% off: giảm 10%.
=|What will happen if Mr. Brown agrees?|They will sign the contract soon|They will ask other suppliers;They will wait a month;They will visit his office|ready to sign this week: sẵn sàng ký trong tuần này.
Hi everyone, Ben is leaving us after eight years. Join us for cake in the break room at 4 p.m. on Friday. Please don't tell him, it's a surprise!|What is happening on Friday?|A farewell party|A birthday party;A training session;A job interview|Ben is leaving us: tiệc chia tay Ben.
=|What should people keep secret?|The party|The cake recipe;Ben's new job;The room number|it's a surprise: đây là điều bất ngờ dành cho Ben.
Hello, I ordered a blue jacket in size M, but I got a black one in size M. I would like to exchange it. How can I send it back? Thank you, Diane|What was wrong with the order?|The color|The size;The price;The delivery date|blue mà nhận black: sai màu, cỡ thì đúng.
=|What does Diane want?|The right jacket|Her money back;A bigger size;A discount|exchange: đổi hàng, không phải trả lại lấy tiền (refund).
Hi Lan, I can't make it to the training on Wednesday because I have a doctor's appointment. Is there another session next week? Thanks, Huy|Why will Huy miss the training?|He has to see a doctor|He is on holiday;He has another meeting;He forgot about it|a doctor's appointment: lịch hẹn khám bệnh.
=|What does Huy ask for?|A different date|A day off;A doctor's name;The training slides|another session next week: buổi khác vào tuần sau.
Reminder: annual leave requests for July must be sent to your manager by 15 June. Late requests may not be approved, as July is our busiest month.|What must staff do by 15 June?|Ask for July holidays|Take their holidays;Work extra hours;Meet the manager|leave requests: đơn xin nghỉ phép.
=|Why might late requests be refused?|July is very busy|The manager is away;The office is closed;There are no holidays left|our busiest month: tháng bận nhất.
Hi Quan, the client liked our design but asked for a simpler logo. They also need the final files a week earlier, on 3 April. Can your team manage that? Vy|What does the client want to change?|The logo|The whole design;The team;The price|asked for a simpler logo: muốn logo đơn giản hơn.
=|What was the original deadline?|10 April|3 April;27 March;17 April|3 April là sớm hơn một tuần, nên hạn cũ là 10 April.
Job opening: part-time receptionist, mornings only. Good English and a friendly voice are essential. Experience is helpful but not required. Email your CV to Jane.|What must the person have?|Good English|Work experience;A car;Free afternoons|essential: bắt buộc phải có.
=|What is true about the job?|It is in the morning|It is full-time;It needs experience;You apply by phone|mornings only: chỉ làm buổi sáng.
Dear guests, breakfast is served from 6:30 to 10:00 on the ground floor. Check-out is at noon. For a late check-out, please ask reception the day before.|How can a guest leave at 2 p.m.?|Ask reception a day earlier|Pay at breakfast;Call at noon;Leave the key in the room|late check-out, the day before: hỏi lễ tân từ hôm trước.
=|When is it too late for breakfast?|10:30|6:30;8:00;9:45|Bữa sáng phục vụ đến 10:00.`;

/* l: nói sao cho lịch sự. tình huống | đúng | ba câu sai cách nhau ; | vì sao */
const LICH=`
Nhờ sếp xem lại bản nháp|Could you take a look at my draft when you have a moment?|Look at my draft now.;You must read my draft.;Why haven't you read my draft?|Could you... when you have a moment mềm hơn câu ra lệnh.
Khách hỏi giá mà bạn chưa biết|Let me check that for you.|I don't know.;That's not my job.;Ask someone else.|Nhận việc tìm hiểu giúp, thay vì chỉ nói không biết.
Không đồng ý với ý kiến của đồng nghiệp|I see what you mean, but I have a different view.|You're wrong.;That's a stupid idea.;No way, forget it.|Ghi nhận ý họ trước rồi mới nêu ý mình.
Từ chối lời mời ăn tối của đối tác|I'd love to, but I already have plans.|No, I don't want to.;Dinner with you? No.;I'm not hungry.|I'd love to, but... là cách từ chối nhẹ nhàng.
Nhắc khách trả tiền|This is a friendly reminder that the invoice is now due.|Pay us now.;Where is our money?;You forgot to pay again.|friendly reminder: lời nhắc thân thiện.
Muốn ngắt lời người đang nói|Sorry to interrupt, but may I add something?|Stop talking.;Listen to me now.;Wait, you talk too much.|Xin lỗi trước rồi xin phép.
Bảo ai đó chờ máy|Would you mind holding for a moment?|Wait.;Don't hang up.;Hold it there.|Would you mind + V-ing rất lịch sự.
Báo với khách là hết hàng|I'm afraid that item is out of stock at the moment.|We don't have it.;It's gone. Too late.;You can't buy that.|I'm afraid... làm tin xấu nhẹ hơn.
Hỏi tên người gọi điện|May I ask who's calling, please?|Who are you?;What's your name?;Say your name.|May I ask... là câu chuẩn khi nghe điện thoại.
Góp ý bài làm của nhân viên|This is a good start. Could we make the intro shorter?|This is bad.;Do it again.;Your intro is boring.|Khen điểm tốt rồi đề nghị cụ thể.
Xin tăng lương|I'd like to discuss my salary, if now is a good time.|Give me more money.;I need a raise now.;You pay me too little.|I'd like to discuss mở đầu cuộc trao đổi, không đòi hỏi.
Nhờ đồng nghiệp nói nhỏ lại|Would you mind keeping it down a little?|Be quiet!;Shut up, please.;You are so loud.|keep it down: nói nhỏ lại; a little làm câu nhẹ hơn.
Báo sếp rằng bạn không kịp hạn|I'm afraid I need one more day. Would that be possible?|I can't finish.;The deadline is impossible.;It's not my fault.|Nêu rõ cần gì và hỏi ý, thay vì than.
Mời khách ngồi|Please have a seat.|Sit down.;Sit there.;You can sit.|have a seat lịch sự hơn sit down.
Trong email, xin thông tin|I would appreciate it if you could send me the details.|Send me the details.;I want the details.;Details, please, fast.|I would appreciate it if... là mẫu rất trang trọng.
Kết thúc cuộc họp khi hết giờ|I'm afraid we're out of time. Shall we continue tomorrow?|OK, finished. Go.;I'm leaving.;You talked too long.|Nêu lý do rồi đề nghị cách tiếp tục.
Nói rằng email thiếu tệp đính kèm|I couldn't find the attachment. Could you resend it?|You forgot the file.;Where's the file?;Your email is wrong.|Nói từ phía mình, không trách người gửi.
Không hiểu câu hỏi của khách|I'm sorry, could you rephrase that, please?|What?;I don't get it.;Your question is unclear.|rephrase: diễn đạt lại bằng cách khác.
Đề nghị một ý trong cuộc họp|How about trying a smaller test first?|We do a small test.;Do what I say.;My idea is the best.|How about + V-ing dùng để gợi ý.
Từ chối giảm giá|Unfortunately, this is our best price for now.|No discount.;Impossible.;You ask for too much.|Unfortunately giúp câu từ chối mềm hơn.
Hỏi đồng nghiệp có đang bận không|Do you have a minute?|Are you free or not?;Stop working for a second.;I need you.|Do you have a minute? là câu quen dùng nơi công sở.
Khách phàn nàn vì chờ lâu|I'm sorry for the wait. Thank you for your patience.|It's busy today.;Everyone has to wait.;Please don't complain.|Xin lỗi và cảm ơn khách đã kiên nhẫn.
Nhờ ai ký giấy tờ|Could I get your signature here, please?|Sign this.;Put your name here.;You have to sign.|Could I get... please là lời nhờ lịch sự.
Xin phép ra ngoài nghe điện thoại|Excuse me, I need to take this call.|My phone. Bye.;Wait here.;I'm busy now.|take a call: nghe điện thoại.
Chúc mừng đồng nghiệp được thăng chức|Congratulations! You really deserve it.|Finally!;You were lucky.;How much do you earn now?|deserve: xứng đáng được nhận.`;

/* t: đối đáp. người kia nói | đúng | ba câu sai cách nhau ; | nghĩa câu người kia nói */
const DAP=`
Could you give me a hand with this?|Sure, what do you need?|My hand is fine.;Yes, I did it yesterday.;It's on the left.|give me a hand: giúp tôi một tay.
How's the report coming along?|Almost done. I'll send it tonight.|It comes by train.;Yes, I like reports.;Along the road.|How's ... coming along? Việc đó tiến triển đến đâu rồi?
Do you mind if I open the window?|Not at all, go ahead.|Yes, please open it.;I don't have a window.;It was open.|Do you mind...? đồng ý thì trả lời Not at all.
Would you like some coffee?|Yes, please. That would be great.|Yes, I would coffee.;I am coffee.;No, I didn't.|Lời mời uống cà phê.
When would suit you?|Wednesday morning works for me.|This suit is blue.;It was last week.;I wear a suit.|suit ở đây là thuận tiện: khi nào thì tiện cho bạn?
Who should I speak to about payroll?|Try Hoa in accounting.|It's paid monthly.;Yes, speak louder.;About two pages.|Tôi nên hỏi ai về bảng lương?
What do you do for a living?|I'm an accountant.|I live in Hanoi.;I'm doing well.;I do it every day.|Hỏi nghề nghiệp, không hỏi nơi ở.
I'm afraid Ms. Lee is out of the office.|When will she be back?|Don't be afraid.;Which color is it?;She is in, thanks.|Cô Lee không có ở văn phòng.
Could you spell your last name, please?|Sure, it's N-G-U-Y-E-N.|My last name is long.;It's my first time.;I spelled it yesterday.|spell: đánh vần.
Shall we get down to business?|Yes, let's start with the budget.|I'm on a business trip.;The stairs are there.;Business is closed.|get down to business: bắt đầu vào việc.
What's the hold-up?|We're still waiting for approval.|Hold it with two hands.;It's up there.;Yes, hold on.|What's the hold-up? Sao lại chậm vậy?
Can we push the deadline back a week?|Let me check with the client first.|Push the door, not pull.;My back hurts.;It was last week.|push back: lùi lại muộn hơn.
Did you get a chance to read my email?|Not yet, but I'll read it after lunch.|Yes, I sent it.;The chance is small.;I have two emails.|get a chance to: có dịp làm gì.
How long does delivery take?|About three business days.|It's two meters long.;In the warehouse.;Yes, it takes.|Hỏi thời gian giao hàng.
Is there anything else I can help you with?|No, that's all. Thank you.|Yes, I can help.;Nothing is there.;I helped you.|Câu hỏi quen thuộc của nhân viên chăm sóc khách hàng.
I haven't seen you for ages!|I know! How have you been?|I'm thirty years old.;You see well.;Ages ago, yes.|for ages: lâu lắm rồi.
Why don't we take a break?|Good idea, I need some fresh air.|Because it's broken.;I didn't break it.;We don't know why.|Why don't we...? là lời rủ, không phải hỏi lý do.
What's on the agenda today?|Two items: hiring and the new office.|The agenda is on the table leg.;It's Tuesday.;Yes, it is on.|Hôm nay họp những mục gì?
Do you have any experience in sales?|Yes, I worked in retail for four years.|Yes, there's a sale today.;It's 50% off.;I sail on weekends.|Câu hỏi phỏng vấn về kinh nghiệm bán hàng.
What are your strengths?|I'm organized and I learn quickly.|I go to the gym.;I'm very tired.;My weakness is chocolate.|strengths: điểm mạnh.
I think there's a mistake in the invoice.|I'm sorry about that. Let me check.|Mistakes are normal, bye.;Thank you, you too.;I love invoices.|Có lỗi trong hóa đơn.
Could you fill me in on what I missed?|Sure. We decided to delay the launch.|Fill the glass, please.;You are not a miss.;I missed the bus.|fill me in: kể lại cho tôi nghe.
Are you free for a quick chat at three?|I have a call at three. How about four?|It costs nothing.;I'm not quick.;Three people are enough.|Hỏi bạn rảnh lúc ba giờ không.
How was your business trip?|Tiring, but we signed the deal.|I'm going next week.;By plane.;It's in Da Nang.|Hỏi chuyến công tác thế nào.
We're running out of time.|OK, let's skip to the last point.|I like running too.;The clock is new.;Run faster in the park.|run out of time: sắp hết giờ.
Can you make it to the workshop?|Yes, I'll be there.|I can't make furniture.;It was made in China.;The shop is closed.|make it to: đến dự được.
What do you think of my proposal?|I like it, but the timeline looks tight.|I think, so I am.;I propose to you.;Of course you think.|Hỏi ý kiến về đề xuất.
Sorry, you're breaking up.|Let me call you back.|We are still together.;I broke nothing.;Up the stairs.|you're breaking up: tiếng của bạn bị ngắt quãng khi gọi.
Can I put you on hold for a second?|Sure, no problem.|Don't touch me.;I hold two jobs.;The second is better.|put on hold: để bạn chờ máy.
The client wants it by tomorrow.|That's tight, but we can do it.|Tomorrow was good.;Buy it yourself.;The client is tall.|by tomorrow: chậm nhất là ngày mai.
Would you prefer to meet online or in person?|Online would be easier for me.|Yes, I would.;I'm a nice person.;The line is busy.|in person: gặp trực tiếp.
Let's call it a day.|Great, see you tomorrow.|Today is Monday.;I'll call you Day.;Which day is it?|call it a day: nghỉ, kết thúc ngày làm việc.
I really appreciate your help.|You're welcome. Anytime.|Yes, you do.;Help me, please.;I appreciate no.|Lời cảm ơn chân thành.
What seems to be the problem?|The screen goes black every ten minutes.|It seems a problem.;No problem, thanks.;I have the seams.|Hỏi máy bị lỗi gì.
Could you walk me through the process?|Of course. First, open the form.|I prefer to drive.;The walk was long.;It's through the door.|walk me through: hướng dẫn tôi từng bước.
How do you deal with stress at work?|I make a list and do one thing at a time.|I deal cards well.;Work is stress.;At eight o'clock.|Câu hỏi phỏng vấn về cách xử lý áp lực.
Is this seat taken?|No, please sit down.|I took it home.;Yes, please sit down.;The seat is blue.|Chỗ này có ai ngồi chưa?
What time shall I book the taxi for?|Six thirty, please.|Two tickets, please.;I read that book.;For my boss.|Đặt taxi lúc mấy giờ?
I'll be on leave next week.|Enjoy! Who should I contact while you're away?|Please don't leave me.;The leaves are green.;See you there next week.|on leave: nghỉ phép.
Congratulations on closing the deal!|Thanks, it was a team effort.|I closed the door.;Not at all, go ahead.;I'm sorry to hear that.|closing the deal: chốt được hợp đồng.`;

const dong=s=>s.trim().split('\n').map(d=>d.split('|'));
let doan='';
export const BAI=[
  ...dong(CUM).map(([cau,d,s,vi],i)=>({k:'cum',ma:'#c'+(i+1),cau,d,s:s.split(','),vi})),
  ...dong(NGU).map(([cau,d,s,vi],i)=>({k:'ngu',ma:'#g'+(i+1),cau,d,s:s.split(','),vi})),
  ...dong(SUA).map(([c,vi],i)=>{const [,a,sai,d,z]=c.match(/^(.*)\[(.+)>(.*)\](.*)$/);return {k:'sua',ma:'#s'+(i+1),cau:a+sai+z,sai,d,dung:(a+d+z).replace('  ',' '),vt:a.trim()?a.trim().split(' ').length:0,vi};}),
  ...dong(XEP).map(([vi,c,khac],i)=>({k:'xep',ma:'#x'+(i+1),vi,manh:c.split(' / '),d:c.replaceAll(' / ',' '),khac:khac?khac.replaceAll(' / ',' '):''})),
  ...dong(DOC).map(([bai,hoi,d,s,vi],i)=>{if(bai!=='=')doan=bai;return {k:'doc',ma:'#d'+(i+1),bai:doan,hoi,d,s:s.split(';'),vi};}),
  ...dong(LICH).map(([hoi,d,s,vi],i)=>({k:'lich',ma:'#l'+(i+1),hoi,d,s:s.split(';'),vi})),
  ...dong(DAP).map(([hoi,d,s,vi],i)=>({k:'dap',ma:'#t'+(i+1),hoi,d,s:s.split(';'),vi})),
];
