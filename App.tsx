
import React, { useState, useEffect, useRef } from 'react';
import { TabType, UserProfile, Transaction, Loan, Notification } from './types';
import { getFinancialAdvice } from './services/geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [loanAmount, setLoanAmount] = useState<number>(8000);
  const [loanPeriod, setLoanPeriod] = useState<number>(12);
  const [agreementChecked, setAgreementChecked] = useState(false);
  const [loanPurpose, setLoanPurpose] = useState('个人日常消费');
  const [showPurposePicker, setShowPurposePicker] = useState(false);
  const [showRepaymentPlan, setShowRepaymentPlan] = useState(false);
  
  // Selected loan for details
  const [selectedLoan, setSelectedLoan] = useState<any>(null);

  // New States for requested fields
  const [interestRate] = useState('7.2%');
  const [repaymentMethod] = useState('等额本息');
  const [bankAccount] = useState('招商银行 (8848)');

  // Welfare Center State
  const [userCoins, setUserCoins] = useState(1250);
  const [dailyClaimed, setDailyClaimed] = useState(false);

  // Membership Payment State
  const [selectedTier, setSelectedTier] = useState<any>(null);
  const [paymentMethodSelection, setPaymentMethodSelection] = useState<'wechat' | 'alipay' | 'bank'>('wechat');
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  const [paymentPassword, setPaymentPassword] = useState('');

  // Agreement Workflow State
  const [showAgreementPreview, setShowAgreementPreview] = useState(false);
  const [viewingAgreement, setViewingAgreement] = useState<string | null>(null);
  const [currentAgreementTab, setCurrentAgreementTab] = useState(0); // 0: 消金, 1: 信托, 2: 银行

  // Post-Loan States
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Fee Breakdown Modal State
  const [showFeeDetail, setShowFeeDetail] = useState<{principal: string, fee: string, installment: number} | null>(null);

  // Chat/Service States
  const [chatMessages, setChatMessages] = useState<{type: 'ai' | 'user', text: string}[]>([
    { type: 'ai', text: '您好，我是您的智能客服助手。关于借款流程、还款时间或提额建议，您可以随时问我。' }
  ]);
  const [isHumanService, setIsHumanService] = useState(false);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [chatInput, setChatInput] = useState('');
  
  const [user] = useState<UserProfile>({
    name: '张先生',
    creditScore: 745,
    creditLimit: 50000,
    availableCredit: 42000,
  });

  const [notifications, setNotifications] = useState<Notification[]>([
    { id: 'n1', type: 'CreditLimit', title: '提额成功通知', message: '恭喜！您的可用额度已从 30,000 元提升至 50,000 元。', time: '10:30', isRead: false },
    { id: 'n2', type: 'Reminder', title: '还款日临近提醒', message: '温馨提示：您的本期还款日为3天后，请确保账户余额充足以免影响征信。', time: '09:15', isRead: false },
    { id: 'n3', type: 'Marketing', title: '专属利息折上折', message: '限时福利！今日借款可享受7折利息优惠，最高可省200元，立即点击查看。', time: '08:00', isRead: false },
    { id: 'n4', type: 'Reminder', title: '本期账单已出', message: '您11月份的还款账单已经生成，本月应还金额：￥856.23。', time: '昨天', isRead: true },
    { id: 'n5', type: 'Marketing', title: '会员专享：免息券到账', message: '恭喜获得一张7天免息券，已发放至您的券包中，请在有效期内使用。', time: '昨天', isRead: true },
    { id: 'n6', type: 'Success', title: '放款成功通知', message: '您的借款申请已处理完毕，资金已汇入尾号2901的银行卡中，请查收。', time: '前天', isRead: true },
    { id: 'n7', type: 'Marketing', title: '双11分期特惠', message: '双11超级分期节开启！数码家电分期至高享12期免息。', time: '前天', isRead: true },
    { id: 'n8', type: 'Reminder', title: '自动还款授权', message: '您的自动还款扣款协议将于近期到期，请及时更新授权以防逾期。', time: '3天前', isRead: true },
  ]);

  const [communityPosts] = useState([
    { 
      id: 1,
      user: '138****2190', 
      amount: '8,000', 
      time: '刚刚', 
      status: '成功下款', 
      avatar: 'fa-user-circle',
      content: '下款速度真的快，利息也合理，解决了最近家里装修的燃眉之急！',
      likes: 124,
      comments: 18,
      hasLiked: false,
      image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&auto=format&fit=crop&q=80'
    },
    { 
      id: 2,
      user: '王**', 
      amount: '12,000', 
      time: '15分钟前', 
      status: '额度生效', 
      avatar: 'fa-circle-user',
      content: '信用好果然审批快，今天刚批了12000元额度，正好给家里添置新家电。',
      likes: 56,
      comments: 4,
      hasLiked: true,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80'
    }
  ]);

  const loanHistory = [
    { id: 'L1004', date: '2024-02-15', amount: 8000, term: 12, status: '还款中', purpose: '个人日常消费', funder: '好分期消费金融', bankCard: '招商银行 (8848)', method: '等额本息' },
    { id: 'L1003', date: '2023-11-10', amount: 5000, term: 6, status: '已结清', purpose: '数码/家电消费', funder: '某某信托有限责任公司', bankCard: '建设银行 (0291)', method: '等额本金' },
    { id: 'L1002', date: '2023-05-20', amount: 12000, term: 12, status: '已结清', purpose: '装修/家具采购', funder: '某城市商业银行', bankCard: '工商银行 (5512)', method: '等额本息' },
    { id: 'L1001', date: '2022-12-01', amount: 3000, term: 3, status: '已结清', purpose: '旅游/教育培训', funder: '好分期消费金融', bankCard: '农业银行 (9921)', method: '等额本息' },
  ];

  // Simulated repayment history data
  const repaymentHistory = [
    { id: 'R5003', date: '2024-01-15', amount: 856.23, method: '自动扣款', bank: '招商银行', card: '8848' },
    { id: 'R5002', date: '2023-12-15', amount: 856.23, method: '主动还款', bank: '招商银行', card: '8848' },
    { id: 'R5001', date: '2023-11-15', amount: 856.23, method: '自动扣款', bank: '招商银行', card: '8848' },
    { id: 'R4006', date: '2023-10-10', amount: 1245.50, method: '主动还款', bank: '建设银行', card: '0291' },
  ];

  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (activeTab === 'service') {
      scrollToBottom();
    }
  }, [chatMessages, isAiTyping, activeTab]);

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    
    const userMsg = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { type: 'user', text: userMsg }]);
    
    setIsAiTyping(true);

    if (isHumanService) {
      setTimeout(() => {
        setChatMessages(prev => [...prev, { type: 'ai', text: '收到您的消息，人工客服小美正在为您核实，请稍等。' }]);
        setIsAiTyping(false);
      }, 1500);
    } else {
      const advice = await getFinancialAdvice(userMsg, `User ${user.name}, Credit limit: ${user.creditLimit}, Available: ${user.availableCredit}.`);
      setChatMessages(prev => [...prev, { type: 'ai', text: advice }]);
      setIsAiTyping(false);
    }
  };

  const switchToHuman = () => {
    if (isHumanService) return;
    setChatMessages(prev => [...prev, { type: 'ai', text: '正在为您分配人工客服，请稍候...' }]);
    setIsAiTyping(true);
    setTimeout(() => {
      setIsHumanService(true);
      setIsAiTyping(false);
      setChatMessages(prev => [...prev, { type: 'ai', text: '您好，人工客服小美已接管服务，请问有什么可以帮您的？' }]);
    }, 2000);
  };

  const hasUnread = notifications.some(n => !n.isRead);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const handleReadAll = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleFinalConfirm = () => {
    setShowAgreementPreview(false);
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
    }, 3000);
  };

  const calculateMonthly = (amt?: number, p?: number) => {
    const amount = amt || loanAmount;
    const period = p || loanPeriod;
    return (amount / period + (amount * 0.000666)).toFixed(2);
  };

  const handleAmountChange = (val: number) => {
    const rounded = Math.round(val / 100) * 100;
    setLoanAmount(Math.min(Math.max(rounded, 1000), 50000));
  };

  const handleDailyCheckIn = () => {
    if (dailyClaimed) return;
    setUserCoins(prev => prev + 50);
    setDailyClaimed(true);
  };

  const handleKeypadClick = (val: string) => {
    if (paymentPassword.length < 6) {
      setPaymentPassword(prev => prev + val);
    }
  };

  const handleDeleteChar = () => {
    setPaymentPassword(prev => prev.slice(0, -1));
  };

  const handleConfirmPasswordPayment = () => {
    if (paymentPassword.length !== 6) return;
    setShowPasswordInput(false);
    setPaymentPassword('');
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
    }, 1500);
  };

  const renderHome = () => (
    <div className="pb-24 animate-in fade-in duration-300">
      <header className="bg-white px-4 pt-6 pb-2 flex justify-between items-center sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white"><i className="fas fa-coins text-sm"></i></div>
          <div><h1 className="text-lg font-bold leading-none">好分期</h1><p className="text-[10px] text-gray-400 mt-1">正规持牌消费金融机构</p></div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setActiveTab('service')} 
            className="w-10 h-10 flex items-center justify-center bg-blue-600 text-white rounded-full transition-all active:scale-90 shadow-lg shadow-blue-100 border-2 border-white ring-2 ring-blue-50"
          >
            <i className="fas fa-headset text-lg"></i>
          </button>
          <div className="relative cursor-pointer p-1 text-gray-600" onClick={() => setActiveTab('notifications')}>
            <i className="far fa-bell text-2xl"></i>
            {hasUnread && <span className="badge-red">{unreadCount}</span>}
          </div>
        </div>
      </header>

      <div className="px-4 mt-2">
        <div className="anyihua-card quota-gradient p-8 flex flex-col items-center">
          <div className="flex items-center text-gray-600 text-sm mb-4">可用额度(元) <i className="fas fa-chevron-right text-[10px] ml-1"></i></div>
          <div className="amount-font text-[56px] text-[#333] leading-none mb-4 tracking-tighter">{user.availableCredit.toLocaleString()}</div>
          <div className="text-xs text-gray-400 mb-8 font-medium">总额度{user.creditLimit.toLocaleString()}.00</div>
          <button onClick={() => setActiveTab('apply')} className="w-full py-4 btn-anyihua text-lg shadow-lg shadow-blue-100 transition-transform active:scale-95">立即提现</button>
        </div>
      </div>

      <div className="px-4 mt-4 grid grid-cols-4 gap-y-6 bg-white py-6 rounded-2xl">
        {[
          { label: '借款', icon: 'fa-user-tag', color: 'bg-blue-100 text-blue-600', tab: 'apply' },
          { label: '还款', icon: 'fa-wallet', color: 'bg-teal-100 text-teal-600', tab: 'loans' },
          { label: '提额', icon: 'fa-arrow-up-right-dots', color: 'bg-blue-50 text-blue-500', tab: 'increase-limit' },
          { label: '福利中心', icon: 'fa-gift', color: 'bg-red-50 text-red-500', tab: 'welfare-center' },
          { label: '会员优惠', icon: 'fa-crown', color: 'bg-orange-100 text-orange-600', tab: 'coupons' },
          { label: '看短剧', icon: 'fa-circle-play', color: 'bg-purple-50 text-purple-600', tab: 'short-drama' },
          { label: '看小说', icon: 'fa-book-open', color: 'bg-amber-50 text-amber-600', tab: 'novel-list' },
          { label: '更多', icon: 'fa-ellipsis', color: 'bg-gray-100 text-gray-500' },
        ].map((item, i) => (
          <div key={i} onClick={() => item.tab && setActiveTab(item.tab as TabType)} className="flex flex-col items-center gap-1.5 cursor-pointer active:scale-90 transition-transform">
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl ${item.color}`}><i className={`fas ${item.icon}`}></i></div>
            <span className="text-[11px] text-gray-600 font-bold">{item.label}</span>
          </div>
        ))}
      </div>

      <div className="px-4 mt-4">
        <div className="bg-white rounded-xl p-3 flex items-center gap-3 overflow-hidden border border-gray-50 shadow-sm">
          <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded italic font-bold shrink-0 z-10">实时</span>
          <div className="marquee-container"><p className="marquee-text text-xs text-gray-500">恭喜 185****1209 提现成功 5000 元 | 恭喜 133****9911 获得授信额度 20000 元</p></div>
        </div>
      </div>

      <div className="px-4 mt-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-gray-800">社区晒单</h3>
          <div className="text-[11px] text-gray-400 flex items-center gap-1">更多发现 <i className="fas fa-chevron-right text-[8px]"></i></div>
        </div>
        <div className="space-y-4">
          {communityPosts.map(post => (
            <div key={post.id} className="anyihua-card overflow-hidden">
              <div className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-300">
                      <i className={`fas ${post.avatar} text-2xl`}></i>
                    </div>
                    <div>
                      <div className="text-[13px] font-bold text-gray-800">{post.user}</div>
                      <div className="text-[10px] text-gray-400 flex items-center gap-2">
                        <span>{post.time}</span>
                        <span className="text-blue-500 font-medium">#{post.status}#</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-bold text-blue-600 amount-font">¥{post.amount}</div>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed mb-3">{post.content}</p>
                <div className="rounded-xl overflow-hidden aspect-[16/9] mb-4">
                  <img src={post.image} className="w-full h-full object-cover" loading="lazy" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderLoans = () => {
    const currentDue = 0;
    const remainingUnpaid = loanAmount; 
    const monthlyAmount = calculateMonthly();

    return (
      <div className="pb-24 animate-in fade-in duration-300 min-h-screen bg-white relative">
        <header className="bg-white px-4 pt-6 pb-2 flex items-center gap-4 sticky top-0 z-20">
          <button onClick={() => setActiveTab('home')} className="w-8 h-8 flex items-center justify-center text-gray-600 active:scale-90 transition-transform">
            <i className="fas fa-chevron-left text-lg"></i>
          </button>
          <h1 className="text-xl font-bold">还款中心</h1>
        </header>

        <div className="px-4 mt-4">
          <div className="anyihua-card bg-gradient-to-br from-blue-600 to-blue-500 p-8 flex flex-col items-center text-white overflow-hidden relative shadow-xl shadow-blue-100">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
            <p className="text-white/70 text-xs mb-3 font-medium uppercase tracking-widest">剩余未还总额 (元)</p>
            <div className="amount-font text-5xl leading-none mb-6 tracking-tight">
              {remainingUnpaid.toLocaleString()}.00
            </div>
            <div className="flex w-full justify-around border-t border-white/10 pt-6">
              <div className="text-center">
                <p className="text-white/60 text-[10px] mb-1">分期期数</p>
                <p className="text-white text-xs font-bold">{loanPeriod}期</p>
              </div>
              <div className="text-center border-l border-white/10 pl-8">
                <p className="text-white/60 text-[10px] mb-1">可用额度</p>
                <p className="text-white text-xs font-bold">¥{user.availableCredit.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 mt-6 grid grid-cols-2 gap-4">
          <button 
            onClick={() => setActiveTab('loan-records')}
            className="flex items-center justify-center gap-3 bg-white border border-gray-100 py-4 rounded-2xl shadow-sm active:scale-[0.98] transition-all"
          >
             <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                <i className="fas fa-file-invoice-dollar text-sm"></i>
             </div>
             <span className="text-sm font-bold text-gray-700">借款记录</span>
          </button>
          <button 
            onClick={() => setActiveTab('repayment-records')}
            className="flex items-center justify-center gap-3 bg-white border border-gray-100 py-4 rounded-2xl shadow-sm active:scale-[0.98] transition-all"
          >
             <div className="w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center text-orange-500">
                <i className="fas fa-history text-sm"></i>
             </div>
             <span className="text-sm font-bold text-gray-700">还款记录</span>
          </button>
        </div>

        <div className="px-4 mt-8">
          <div className="flex justify-between items-end mb-4">
             <div>
               <h3 className="font-bold text-gray-800 text-base">本期应还</h3>
               <p className="text-[10px] text-gray-400 mt-0.5">暂无已出账单</p>
             </div>
             <div className="text-right">
                <p className="text-[10px] text-gray-400 mb-0.5">下个还款日</p>
                <span className="text-xs text-blue-500 font-bold bg-blue-50 px-2 py-0.5 rounded-full">10天后</span>
             </div>
          </div>
          
          <div className="anyihua-card p-6 border border-gray-50 flex flex-col gap-6">
             <div className="flex justify-between items-center">
                <div className="flex items-baseline gap-1">
                   <span className="text-sm font-bold text-gray-400 amount-font">¥</span>
                   <span className="text-3xl font-bold text-gray-400 amount-font">{currentDue.toFixed(2)}</span>
                </div>
                <button className="px-6 py-2.5 bg-gray-100 text-gray-400 text-xs font-bold rounded-full cursor-not-allowed">暂无欠款</button>
             </div>
             
             <div className="bg-gray-50 rounded-xl p-4 flex items-start gap-3">
                <i className="fas fa-circle-check text-blue-500 text-sm mt-0.5"></i>
                <div>
                   <p className="text-xs font-bold text-gray-700">您目前没有逾期欠款</p>
                   <p className="text-[10px] text-gray-400 mt-1">请保持良好的还款习惯，维护个人征信。</p>
                </div>
             </div>
          </div>
        </div>

        <div className="px-4 mt-10 pb-10">
           <div className="flex justify-between items-center mb-5">
             <h3 className="font-bold text-gray-800 text-sm">未来3个月还款计划</h3>
             <button 
               onClick={() => setShowRepaymentPlan(true)}
               className="text-[11px] text-blue-500 font-bold flex items-center gap-1 active:opacity-60"
             >
                查看更多期次 <i className="fas fa-chevron-right text-[8px]"></i>
             </button>
           </div>
           
           <div className="space-y-3">
              {[1, 2, 3].map(i => {
                const date = new Date();
                date.setMonth(date.getMonth() + i);
                const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-15`;
                const principal = (loanAmount / loanPeriod).toFixed(2);
                const fee = (loanAmount * 0.000666).toFixed(2);
                
                return (
                  <div key={i} className="flex justify-between items-center p-4 rounded-2xl bg-white border border-gray-100 shadow-sm transition-all active:bg-gray-50">
                     <div className="flex gap-3 items-center">
                        <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center">
                           <i className="fas fa-calendar-alt text-sm"></i>
                        </div>
                        <div>
                           <p className="text-xs font-bold text-gray-800">第 {i} 期应还</p>
                           <p className="text-[10px] text-gray-400">预期还款日：{dateStr}</p>
                        </div>
                     </div>
                     <button 
                       onClick={() => setShowFeeDetail({ principal, fee, installment: i })}
                       className="text-right group"
                     >
                        <p className="text-xs font-bold text-gray-800 amount-font group-active:text-blue-500 transition-colors">¥{monthlyAmount}</p>
                        <p className="text-[9px] text-blue-400 font-bold flex items-center justify-end gap-1">待出账 <i className="fas fa-info-circle text-[8px]"></i></p>
                     </button>
                  </div>
                );
              })}
           </div>
        </div>

        {showFeeDetail && (
          <div className="fixed inset-0 bg-black/40 z-[350] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-xs rounded-[2rem] p-8 shadow-2xl animate-in zoom-in duration-300">
               <div className="flex justify-between items-center mb-6">
                  <h4 className="font-bold text-gray-800 text-lg">第 {showFeeDetail.installment} 期费项明细</h4>
                  <button onClick={() => setShowFeeDetail(null)} className="text-gray-300 active:text-gray-500"><i className="fas fa-times-circle text-xl"></i></button>
               </div>
               <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center">
                     <span className="text-gray-400 text-xs font-medium">应还本金</span>
                     <span className="text-gray-800 font-bold text-sm amount-font">¥{showFeeDetail.principal}</span>
                  </div>
                  <div className="flex justify-between items-center">
                     <span className="text-gray-400 text-xs font-medium">应还息费</span>
                     <span className="text-gray-800 font-bold text-sm amount-font">¥{showFeeDetail.fee}</span>
                  </div>
                  <div className="h-px bg-gray-50"></div>
                  <div className="flex justify-between items-center">
                     <span className="text-gray-800 font-bold text-xs">合计</span>
                     <span className="text-blue-600 font-bold text-lg amount-font">¥{(Number(showFeeDetail.principal) + Number(showFeeDetail.fee)).toFixed(2)}</span>
                  </div>
               </div>
               <button onClick={() => setShowFeeDetail(null)} className="w-full py-3 bg-blue-600 text-white rounded-full font-bold text-sm shadow-lg shadow-blue-100">关闭</button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderLoanRecords = () => (
    <div className="pb-24 pt-6 px-4 animate-in slide-in-from-right duration-300 min-h-screen bg-white">
      <header className="flex items-center gap-4 mb-8">
        <button onClick={() => setActiveTab('loans')} className="w-8 h-8 flex items-center justify-center text-gray-600 active:scale-90 transition-transform">
          <i className="fas fa-chevron-left text-lg"></i>
        </button>
        <h1 className="text-xl font-bold text-gray-800">借款记录</h1>
      </header>

      <div className="space-y-4">
        {loanHistory.map(record => (
          <div 
            key={record.id} 
            onClick={() => { setSelectedLoan(record); setActiveTab('loan-details'); }}
            className="anyihua-card p-5 border border-gray-50 hover:border-blue-100 transition-all active:scale-[0.99] cursor-pointer"
          >
             <div className="flex justify-between items-start mb-4">
                <div>
                   <h3 className="text-[13px] font-bold text-gray-800 mb-0.5">{record.purpose}</h3>
                   <p className="text-[10px] text-gray-400 font-medium">借款单号: {record.id}</p>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg ${record.status === '已结清' ? 'bg-gray-100 text-gray-400' : 'bg-blue-50 text-blue-500'}`}>
                   {record.status}
                </span>
             </div>
             
             <div className="flex justify-between items-end">
                <div>
                   <p className="text-[10px] text-gray-400 mb-1">借款时间</p>
                   <p className="text-xs font-bold text-gray-700">{record.date}</p>
                </div>
                <div className="text-center">
                   <p className="text-[10px] text-gray-400 mb-1">借款期限</p>
                   <p className="text-xs font-bold text-gray-700">{record.term}期</p>
                </div>
                <div className="text-right">
                   <p className="text-[10px] text-gray-400 mb-1">借款金额</p>
                   <p className="text-xl font-bold text-blue-600 amount-font">¥{record.amount.toLocaleString()}</p>
                </div>
             </div>
             
             {record.status === '还款中' && (
                <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>
                      <span className="text-[10px] text-blue-500 font-bold">本期账单生成中</span>
                   </div>
                   <div className="text-[11px] text-blue-600 font-bold flex items-center gap-1">
                      详情 <i className="fas fa-chevron-right text-[8px]"></i>
                   </div>
                </div>
             )}
          </div>
        ))}
      </div>
      
      <div className="py-12 text-center">
          <p className="text-xs text-gray-300 font-medium">— 仅展示您的借款历史记录 —</p>
      </div>
    </div>
  );

  const renderRepaymentRecords = () => (
    <div className="pb-24 pt-6 px-4 animate-in slide-in-from-right duration-300 min-h-screen bg-[#F7F9FC]">
      <header className="flex items-center gap-4 mb-8">
        <button onClick={() => setActiveTab('loans')} className="w-8 h-8 flex items-center justify-center text-gray-600 active:scale-90 transition-transform">
          <i className="fas fa-chevron-left text-lg"></i>
        </button>
        <h1 className="text-xl font-bold text-gray-800">还款记录</h1>
      </header>

      <div className="space-y-4">
        {repaymentHistory.map(record => (
          <div 
            key={record.id} 
            className="anyihua-card p-5 border border-transparent shadow-sm hover:border-blue-100 transition-all"
          >
             <div className="flex justify-between items-start mb-5">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center">
                      <i className="fas fa-check-circle"></i>
                   </div>
                   <div>
                      <h3 className="text-[14px] font-bold text-gray-800">还款成功</h3>
                      <p className="text-[10px] text-gray-400 font-medium">{record.id}</p>
                   </div>
                </div>
                <div className="text-right">
                   <p className="text-xl font-bold text-gray-800 amount-font">¥{record.amount.toLocaleString()}</p>
                   <p className="text-[10px] text-gray-400">{record.date}</p>
                </div>
             </div>
             
             <div className="pt-4 border-t border-gray-50 space-y-2.5">
                <div className="flex justify-between items-center">
                   <span className="text-gray-400 text-[11px]">还款方式</span>
                   <span className="text-gray-700 text-[11px] font-bold">{record.method}</span>
                </div>
                <div className="flex justify-between items-center">
                   <span className="text-gray-400 text-[11px]">扣款银行卡</span>
                   <div className="flex items-center gap-1.5">
                      <span className="text-gray-700 text-[11px] font-bold">{record.bank}</span>
                      <span className="text-gray-400 text-[10px] tracking-widest font-bold">({record.card})</span>
                   </div>
                </div>
             </div>
          </div>
        ))}
      </div>
      
      <div className="py-12 text-center">
          <p className="text-xs text-gray-300 font-medium">— 仅展示您的历史实还记录 —</p>
      </div>
    </div>
  );

  const renderBankCards = () => (
    <div className="pb-24 pt-6 px-4 animate-in slide-in-from-right duration-300 min-h-screen bg-[#F7F9FC]">
      <header className="flex items-center gap-4 mb-8">
        <button onClick={() => setActiveTab('advisor')} className="w-8 h-8 flex items-center justify-center text-gray-600 active:scale-90 transition-transform">
          <i className="fas fa-chevron-left text-lg"></i>
        </button>
        <h1 className="text-xl font-bold text-gray-800">银行卡中心</h1>
      </header>

      <div className="space-y-6">
        {[
          { bank: '招商银行', type: '储蓄卡', card: '8848', color: 'from-[#E61919] to-[#FF4D4D]', logo: 'fa-building-columns' },
          { bank: '建设银行', type: '储蓄卡', card: '0291', color: 'from-[#0066B3] to-[#3399FF]', logo: 'fa-building-columns' },
        ].map((card, i) => (
          <div key={i} className={`relative h-44 rounded-3xl bg-gradient-to-br ${card.color} p-6 text-white shadow-xl shadow-gray-200 overflow-hidden`}>
             <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2"></div>
             <div className="relative z-10 flex justify-between items-start">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md">
                      <i className={`fas ${card.logo} text-lg text-white`}></i>
                   </div>
                   <div>
                      <h3 className="font-bold text-lg leading-tight">{card.bank}</h3>
                      <p className="text-[10px] opacity-70 uppercase tracking-widest">{card.type}</p>
                   </div>
                </div>
                <span className="text-[10px] font-bold bg-white/20 px-2.5 py-1 rounded-full backdrop-blur-md border border-white/20">默认还款卡</span>
             </div>
             
             <div className="mt-10 flex items-center gap-4">
                <div className="flex gap-2">
                   {[1,2,3,4].map(dot => <div key={dot} className="w-1.5 h-1.5 bg-white/40 rounded-full"></div>)}
                </div>
                <div className="flex gap-2">
                   {[1,2,3,4].map(dot => <div key={dot} className="w-1.5 h-1.5 bg-white/40 rounded-full"></div>)}
                </div>
                <div className="flex gap-2">
                   {[1,2,3,4].map(dot => <div key={dot} className="w-1.5 h-1.5 bg-white/40 rounded-full"></div>)}
                </div>
                <span className="text-2xl font-bold amount-font leading-none">{card.card}</span>
             </div>
             
             <div className="absolute bottom-6 right-8 opacity-20">
                <i className="fas fa-wifi-3 text-4xl rotate-90"></i>
             </div>
          </div>
        ))}
        
        <button className="w-full py-5 border-2 border-dashed border-gray-300 rounded-3xl flex flex-col items-center justify-center gap-2 text-gray-400 active:bg-gray-100 transition-all">
           <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
              <i className="fas fa-plus"></i>
           </div>
           <span className="text-xs font-bold">添加新银行卡</span>
        </button>
      </div>

      <div className="py-12 text-center">
          <p className="text-[10px] text-gray-300 font-medium italic">目前仅支持绑定本人名下的储蓄卡</p>
      </div>
    </div>
  );

  const renderContracts = () => (
    <div className="pb-24 pt-6 px-4 animate-in slide-in-from-right duration-300 min-h-screen bg-[#F7F9FC]">
      <header className="flex items-center gap-4 mb-8">
        <button onClick={() => setActiveTab('advisor')} className="w-8 h-8 flex items-center justify-center text-gray-600 active:scale-90 transition-transform">
          <i className="fas fa-chevron-left text-lg"></i>
        </button>
        <h1 className="text-xl font-bold text-gray-800">合同管理</h1>
      </header>

      <div className="space-y-6">
        {[
          { 
            title: '借款合同', 
            icon: 'fa-file-invoice-dollar', 
            desc: '包含每笔借款的明细条款与法律保障', 
            color: 'text-blue-500', 
            bg: 'bg-blue-50',
            items: ['借款协议 (L1004)', '借款协议 (L1003)']
          },
          { 
            title: '银行代扣协议', 
            icon: 'fa-signature', 
            desc: '授权银行自动从您的账户划扣应还款项', 
            color: 'text-emerald-500', 
            bg: 'bg-emerald-50',
            items: ['自动还款扣款授权书']
          },
          { 
            title: '其他协议', 
            icon: 'fa-ellipsis-h', 
            desc: '隐私保护政策、征信授权等通用协议', 
            color: 'text-orange-500', 
            bg: 'bg-orange-50',
            items: ['征信查询授权协议', '个人信息保护政策']
          },
        ].map((group, i) => (
          <div key={i} className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 overflow-hidden">
             <div className="flex items-center gap-4 mb-5 pb-5 border-b border-gray-50">
                <div className={`w-12 h-12 ${group.bg} ${group.color} rounded-2xl flex items-center justify-center text-xl`}>
                   <i className={`fas ${group.icon}`}></i>
                </div>
                <div>
                   <h3 className="font-bold text-[15px] text-gray-800">{group.title}</h3>
                   <p className="text-[10px] text-gray-400 mt-0.5">{group.desc}</p>
                </div>
             </div>
             
             <div className="space-y-3">
                {group.items.map((item, j) => (
                  <div key={j} className="flex justify-between items-center py-2 group cursor-pointer active:opacity-60">
                     <span className="text-xs text-gray-600 font-medium group-hover:text-blue-600 transition-colors">{item}</span>
                     <div className="flex items-center gap-2">
                        <span className="text-[9px] text-gray-300">查看详情</span>
                        <i className="fas fa-chevron-right text-[8px] text-gray-300"></i>
                     </div>
                  </div>
                ))}
             </div>
          </div>
        ))}
      </div>

      <div className="py-12 text-center">
          <p className="text-[10px] text-gray-300 font-medium">— 合同均已完成电子签署并由公证处存证 —</p>
      </div>
    </div>
  );

  const renderLoanDetails = () => {
    if (!selectedLoan) return null;
    const monthly = calculateMonthly(selectedLoan.amount, selectedLoan.term);
    
    return (
      <div className="pb-24 pt-6 px-4 animate-in slide-in-from-right duration-300 min-h-screen bg-white">
        <header className="flex items-center gap-4 mb-8">
          <button onClick={() => setActiveTab('loan-records')} className="w-8 h-8 flex items-center justify-center text-gray-600 active:scale-90 transition-transform">
            <i className="fas fa-chevron-left text-lg"></i>
          </button>
          <h1 className="text-xl font-bold text-gray-800">借款详情</h1>
        </header>

        <div className="anyihua-card p-8 flex flex-col items-center border border-gray-50 mb-6 bg-gradient-to-b from-blue-50/20 to-white">
           <p className="text-gray-400 text-[11px] font-bold uppercase mb-2 tracking-widest">借款金额 (元)</p>
           <div className="amount-font text-[48px] text-blue-600 leading-none mb-4 tracking-tighter">¥{selectedLoan.amount.toLocaleString()}.00</div>
           <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${selectedLoan.status === '已结清' ? 'bg-gray-100 text-gray-400' : 'bg-blue-600 text-white'}`}>
             {selectedLoan.status}
           </span>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
           <div className="bg-[#F9FBFF] p-4 rounded-2xl border border-blue-50/50">
              <p className="text-[10px] text-gray-400 mb-1">借款单号</p>
              <p className="text-xs font-bold text-gray-700">{selectedLoan.id}</p>
           </div>
           <div className="bg-[#F9FBFF] p-4 rounded-2xl border border-blue-50/50">
              <p className="text-[10px] text-gray-400 mb-1">借款日期</p>
              <p className="text-xs font-bold text-gray-700">{selectedLoan.date}</p>
           </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-50 shadow-sm overflow-hidden mb-6">
           <div className="px-5 py-4 flex justify-between items-center border-b border-gray-50">
              <span className="text-gray-400 text-xs">出资方</span>
              <span className="text-gray-800 font-bold text-xs">{selectedLoan.funder}</span>
           </div>
           <div className="px-5 py-4 flex justify-between items-center border-b border-gray-50">
              <span className="text-gray-400 text-xs">收款账户</span>
              <span className="text-gray-800 font-bold text-xs">{selectedLoan.bankCard}</span>
           </div>
           <div className="px-5 py-4 flex justify-between items-center border-b border-gray-50">
              <span className="text-gray-400 text-xs">期数 / 还款方式</span>
              <span className="text-gray-800 font-bold text-xs">{selectedLoan.term}期 / {selectedLoan.method}</span>
           </div>
           <div className="px-5 py-4 flex justify-between items-center">
              <span className="text-gray-400 text-xs">单期应还</span>
              <span className="text-blue-600 font-bold text-xs amount-font">¥{monthly}</span>
           </div>
        </div>

        <div className="mt-8">
           <h3 className="font-bold text-gray-800 text-sm mb-4">借据还款计划</h3>
           <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1 scrollbar-hide">
              {Array.from({ length: selectedLoan.term }).map((_, i) => {
                const date = new Date(selectedLoan.date);
                date.setMonth(date.getMonth() + i + 1);
                const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                
                return (
                  <div key={i} className="flex justify-between items-center p-4 rounded-xl bg-gray-50/50 border border-gray-50">
                     <div className="flex flex-col">
                        <span className="text-[11px] font-bold text-gray-700">{i + 1}/{selectedLoan.term}期</span>
                        <span className="text-[9px] text-gray-400">预计还款日 {dateStr}</span>
                     </div>
                     <div className="text-right">
                        <p className="text-xs font-bold text-gray-800 amount-font">¥{monthly}</p>
                        <span className={`text-[9px] font-bold ${selectedLoan.status === '已结清' ? 'text-gray-300 line-through' : 'text-blue-400'}`}>
                           {selectedLoan.status === '已结清' ? '已还款' : '待出账'}
                        </span>
                     </div>
                  </div>
                );
              })}
           </div>
        </div>

        <div className="py-12 text-center">
            <p className="text-xs text-gray-300 font-medium">— 借据相关文件请查看电子合同 —</p>
        </div>
      </div>
    );
  };

  const renderIncreaseLimit = () => (
    <div className="pb-24 pt-6 px-4 animate-in slide-in-from-right duration-300 min-h-screen bg-white">
      <header className="flex items-center gap-4 mb-8">
        <button onClick={() => setActiveTab('home')} className="w-8 h-8 flex items-center justify-center text-gray-600 active:scale-90 transition-transform">
          <i className="fas fa-chevron-left text-lg"></i>
        </button>
        <h1 className="text-xl font-bold text-gray-800">提额中心</h1>
      </header>

      <div className="anyihua-card bg-gradient-to-br from-[#0076FF] to-[#4096ff] p-8 flex flex-col items-center text-white mb-8 shadow-xl shadow-blue-100">
         <p className="text-white/70 text-[11px] mb-2 font-medium">当前总额度 (元)</p>
         <div className="amount-font text-[44px] leading-none mb-6">{user.creditLimit.toLocaleString()}</div>
         <p className="text-white/60 text-[10px] mb-4 text-center">分期借款，按时还款有助于提升额度</p>
         <button onClick={() => setActiveTab('apply')} className="w-full py-3.5 bg-white text-blue-600 rounded-full font-bold text-sm shadow-lg active:scale-95 transition-transform">立即借款</button>
      </div>

      <div className="mb-10">
         <h3 className="font-bold text-gray-800 text-base mb-4">资料补充提额</h3>
         <div className="anyihua-card p-5 border border-blue-50 flex items-center justify-between bg-blue-50/20">
            <div className="flex items-center gap-4">
               <div className="w-11 h-11 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-xl">
                  <i className="fas fa-building-user"></i>
               </div>
               <div>
                  <p className="text-sm font-bold text-gray-800">公积金提额</p>
                  <p className="text-[10px] text-gray-500 mt-1">最高可提 10,000 元</p>
               </div>
            </div>
            <button className="px-5 py-2 bg-blue-600 text-white rounded-full text-xs font-bold active:scale-95 transition-transform">去补充</button>
         </div>
      </div>

      <div>
         <h3 className="font-bold text-gray-800 text-base mb-4">提额小妙招</h3>
         <div className="space-y-4">
            {[
               { icon: 'fa-bell', label: '开通APP通知权限', desc: '及时获取提额及优惠动态', color: 'bg-orange-50 text-orange-500' },
               { icon: 'fa-star', label: '应用商店五星好评', desc: '您的肯定是我们前进的动力', color: 'bg-yellow-50 text-yellow-500' },
               { icon: 'fa-comments', label: '关注官方公众号', desc: '获取最新活动与提额资讯', color: 'bg-green-50 text-green-500' },
            ].map((trick, i) => (
               <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white border border-gray-50 shadow-sm active:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                     <div className={`w-10 h-10 ${trick.color} rounded-xl flex items-center justify-center text-lg`}>
                        <i className={`fas ${trick.icon}`}></i>
                     </div>
                     <div>
                        <p className="text-[13px] font-bold text-gray-800">{trick.label}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">{trick.desc}</p>
                     </div>
                  </div>
                  <i className="fas fa-chevron-right text-[10px] text-gray-300"></i>
               </div>
            ))}
         </div>
      </div>

      <div className="py-12 text-center">
          <p className="text-[10px] text-gray-300 font-medium italic">温馨提示：最终额度以系统审批为准</p>
      </div>
    </div>
  );

  const renderWelfareCenter = () => (
    <div className="pb-24 pt-6 px-4 animate-in slide-in-from-right duration-300 min-h-screen bg-white">
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button onClick={() => setActiveTab('home')} className="w-8 h-8 flex items-center justify-center text-gray-600 active:scale-90 transition-transform">
            <i className="fas fa-chevron-left text-lg"></i>
          </button>
          <h1 className="text-xl font-bold text-gray-800">福利中心</h1>
        </div>
        <div className="flex items-center gap-2 bg-orange-50 px-3 py-1.5 rounded-full border border-orange-100">
           <i className="fas fa-coins text-orange-400 text-sm"></i>
           <span className="text-sm font-bold text-orange-600 amount-font">{userCoins}</span>
        </div>
      </header>

      <div className="anyihua-card bg-gradient-to-br from-[#FF9D00] to-[#FF6B00] p-6 text-white mb-8 overflow-hidden relative shadow-xl shadow-orange-100">
         <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
         <div className="relative z-10">
            <h3 className="text-lg font-bold mb-1">每日签到领金币</h3>
            <p className="text-white/80 text-[10px] mb-6">连续签到7天，更有大额免息券相送</p>
            <div className="grid grid-cols-7 gap-1.5 mb-6">
               {[10, 20, 30, 40, 50, 60, 100].map((val, i) => (
                 <div key={i} className={`flex flex-col items-center p-2 rounded-xl border ${i === 0 || dailyClaimed ? 'bg-white/20 border-white/20' : 'bg-white/10 border-white/10'}`}>
                    <span className="text-[9px] mb-1 opacity-70">Day {i+1}</span>
                    <i className="fas fa-coins text-[10px] mb-1 text-yellow-300"></i>
                    <span className="text-[10px] font-bold">+{val}</span>
                 </div>
               ))}
            </div>
            <button 
              onClick={handleDailyCheckIn}
              disabled={dailyClaimed}
              className={`w-full py-3.5 rounded-full font-bold text-sm shadow-lg transition-all active:scale-95 ${dailyClaimed ? 'bg-white/20 text-white/50 cursor-not-allowed' : 'bg-white text-orange-600'}`}
            >
              {dailyClaimed ? '今日已签到' : '立即签到'}
            </button>
         </div>
      </div>

      <div className="mb-10">
         <div className="flex justify-between items-center mb-5">
            <h3 className="font-bold text-gray-800 text-base">游戏赚金币</h3>
            <span className="text-[11px] text-gray-400">更多好玩 <i className="fas fa-chevron-right text-[8px]"></i></span>
         </div>
         <div className="grid grid-cols-2 gap-4">
            {[
               { name: '欢乐大转盘', icon: 'fa-dharmachakra', color: 'bg-red-50 text-red-500', prize: '最高888金币' },
               { name: '金豆消消乐', icon: 'fa-puzzle-piece', color: 'bg-purple-50 text-purple-500', prize: '每日赢取免息券' },
               { name: '幸运翻翻乐', icon: 'fa-layer-group', color: 'bg-blue-50 text-blue-500', prize: '抽万元提额包' },
               { name: '答题赢好礼', icon: 'fa-lightbulb', color: 'bg-yellow-50 text-yellow-500', prize: '闯关瓜分百万金币' },
            ].map((game, i) => (
               <div key={i} className="anyihua-card p-4 border border-gray-50 hover:border-orange-200 transition-all active:scale-[0.98] flex flex-col items-center text-center">
                  <div className={`w-12 h-12 ${game.color} rounded-2xl flex items-center justify-center text-2xl mb-3`}>
                     <i className={`fas ${game.icon}`}></i>
                  </div>
                  <p className="text-xs font-bold text-gray-800 mb-1">{game.name}</p>
                  <p className="text-[9px] text-orange-500 font-medium">{game.prize}</p>
               </div>
            ))}
         </div>
      </div>

      <div>
         <h3 className="font-bold text-gray-800 text-base mb-4">更多福利任务</h3>
         <div className="space-y-3">
            {[
               { label: '完善个人基础资料', prize: '200金币', icon: 'fa-id-card', color: 'text-blue-500', bg: 'bg-blue-50' },
               { label: '邀请好友首借成功', prize: '1000金币', icon: 'fa-user-plus', color: 'text-emerald-500', bg: 'bg-emerald-50' },
               { label: '观看金融知识小短片', prize: '30金币', icon: 'fa-video', color: 'text-orange-500', bg: 'bg-orange-50' },
            ].map((task, i) => (
               <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white border border-gray-50 shadow-sm active:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                     <div className={`w-10 h-10 ${task.bg} ${task.color} rounded-xl flex items-center justify-center text-lg`}>
                        <i className={`fas ${task.icon}`}></i>
                     </div>
                     <div>
                        <p className="text-[13px] font-bold text-gray-800">{task.label}</p>
                        <p className="text-[10px] text-orange-500 font-bold mt-0.5">奖励：{task.prize}</p>
                     </div>
                  </div>
                  <button className="px-4 py-1.5 border border-blue-600 text-blue-600 text-[10px] font-bold rounded-full active:bg-blue-600 active:text-white transition-all">去完成</button>
               </div>
            ))}
         </div>
      </div>

      <div className="py-12 text-center">
          <p className="text-[10px] text-gray-300 font-medium">金币可用于兑换免息券、提额包等精美好礼</p>
      </div>
    </div>
  );

  const renderCoupons = () => (
    <div className="pb-24 pt-6 px-4 animate-in slide-in-from-right duration-300 min-h-screen bg-[#0A0D14]">
      <header className="flex items-center gap-4 mb-8">
        <button onClick={() => setActiveTab('home')} className="w-8 h-8 flex items-center justify-center text-gray-400 active:scale-90 transition-transform">
          <i className="fas fa-chevron-left text-lg"></i>
        </button>
        <h1 className="text-xl font-bold text-white">会员优惠</h1>
      </header>

      <div className="mb-10">
         <div className="flex justify-between items-end mb-5">
           <h3 className="font-bold text-white text-base">会员权益订阅</h3>
           <span className="text-[10px] text-gray-500 tracking-wider">专享极致省钱方案</span>
         </div>
         
         <div className="flex overflow-x-auto gap-5 pb-6 scrollbar-hide snap-x px-1">
            {[
               { 
                 price: '9.9', 
                 label: '铜牌体验', 
                 period: '30天', 
                 tag: '入门首选',
                 gradient: 'from-[#432314] via-[#7D4C33] to-[#432314]',
                 borderColor: 'border-[#7D4C33]/30',
                 iconColor: 'text-[#CD7F32]',
                 perks: ['5元利息抵扣券 x 2', '提额优先审批', '金币加成 5%'] 
               },
               { 
                 price: '39.9', 
                 label: '铂金高级', 
                 period: '90天', 
                 tag: '超值推荐',
                 gradient: 'from-[#1E272E] via-[#485460] to-[#1E272E]',
                 borderColor: 'border-white/10',
                 iconColor: 'text-blue-300',
                 isFeatured: true,
                 perks: ['20元利息抵扣券 x 3', '逾期费减免机会 x 1', '金币加成 15%', '专属客服绿色通道'] 
               },
               { 
                 price: '98', 
                 label: '至尊黑金', 
                 period: '365天', 
                 tag: '尊贵身份',
                 gradient: 'from-[#1A1A1A] via-[#2A2A2A] to-[#000000]',
                 borderColor: 'border-[#D4AF37]/40',
                 iconColor: 'text-[#D4AF37]',
                 perks: ['50元利息抵扣券 x 5', '利息终身95折', '大额提额礼包', '金币加成 30%', '生日专属神秘礼'] 
               },
            ].map((tier, i) => (
               <div 
                 key={i} 
                 className={`snap-center min-w-[280px] rounded-[2.5rem] bg-gradient-to-br ${tier.gradient} p-[1px] ${tier.isFeatured ? 'ring-2 ring-blue-500/20' : ''} shadow-2xl relative overflow-hidden`}
               >
                  <div className={`bg-transparent backdrop-blur-3xl rounded-[2.4rem] p-7 h-full flex flex-col border ${tier.borderColor}`}>
                    <div className="absolute top-4 right-6">
                       <span className={`text-[9px] font-bold px-3 py-1 rounded-full uppercase tracking-tighter bg-white/5 border border-white/10 ${tier.iconColor}`}>
                         {tier.tag}
                       </span>
                    </div>

                    <div className="mb-8 mt-2">
                       <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em] mb-3">{tier.label}</p>
                       <div className="flex items-baseline gap-1">
                          <span className={`text-xl font-medium ${tier.iconColor}`}>¥</span>
                          <span className="text-4xl font-bold amount-font text-white">{tier.price}</span>
                          <span className="text-[10px] text-gray-500 ml-1 font-bold">/ {tier.period}</span>
                       </div>
                    </div>

                    <div className="flex-1 space-y-4 mb-10">
                       {tier.perks.map((perk, j) => (
                          <div key={j} className="flex items-start gap-3">
                             <div className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center bg-white/5 ${tier.iconColor}`}>
                               <i className="fas fa-check text-[8px]"></i>
                             </div>
                             <span className="text-[11px] text-gray-300 font-medium leading-tight">{perk}</span>
                          </div>
                       ))}
                    </div>

                    <button 
                      onClick={() => { setSelectedTier(tier); setActiveTab('cashier'); }}
                      className={`w-full py-4 rounded-2xl text-[13px] font-bold transition-all active:scale-95 shadow-lg ${tier.isFeatured ? 'bg-blue-600 text-white shadow-blue-900/40' : i === 2 ? 'bg-[#D4AF37] text-black shadow-yellow-900/20' : 'bg-white/10 text-white hover:bg-white/20'}`}
                    >
                       立即开通
                    </button>
                  </div>
                  
                  <div className="absolute inset-0 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 mix-blend-overlay"></div>
               </div>
            ))}
         </div>
      </div>

      <div className="bg-white/5 rounded-[2.5rem] p-6 border border-white/5">
         <div className="flex justify-between items-center mb-6 px-2">
            <h3 className="font-bold text-white text-base">专属领券中心</h3>
            <span className="text-[11px] text-blue-400 font-bold">我的券包</span>
         </div>
         
         <div className="space-y-4">
            {[
               { title: '7天免息特权', desc: '限尊享会员领取使用', value: 'FREE', type: '无息', color: 'text-orange-400', bg: 'bg-orange-400/10' },
               { title: '大额利息折扣', desc: '满5000元分期立享', value: '8.5折', type: '会员专属', color: 'text-blue-400', bg: 'bg-blue-400/10' },
               { title: '息费立减特惠', desc: '还款时自动抵扣', value: '50元', type: '现金抵扣', color: 'text-rose-400', bg: 'bg-rose-400/10' },
            ].map((coupon, i) => (
               <div key={i} className="flex bg-[#12161F] rounded-[1.8rem] overflow-hidden border border-white/5 group active:scale-[0.98] transition-all">
                  <div className={`w-24 shrink-0 ${coupon.bg} flex flex-col items-center justify-center p-4 border-r border-dashed border-white/10`}>
                     <span className={`text-xl font-bold amount-font ${coupon.color}`}>{coupon.value}</span>
                     <span className={`text-[8px] font-black ${coupon.color} uppercase mt-1 tracking-widest`}>{coupon.type}</span>
                  </div>
                  <div className="flex-1 p-5 flex items-center justify-between">
                     <div>
                        <p className="text-[13px] font-bold text-gray-200">{coupon.title}</p>
                        <p className="text-[10px] text-gray-500 mt-1 font-medium">{coupon.desc}</p>
                     </div>
                     <button className="px-5 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-[10px] font-bold rounded-full transition-colors">领取</button>
                  </div>
               </div>
            ))}
         </div>
      </div>

      <div className="py-12 text-center">
          <p className="text-[9px] text-gray-600 font-bold uppercase tracking-[0.3em]">HaoFenQi Premium Membership Service</p>
      </div>
    </div>
  );

  const renderCashier = () => (
    <div className="pb-10 pt-6 px-4 animate-in slide-in-from-bottom duration-300 min-h-screen bg-white flex flex-col relative">
      <header className="flex items-center gap-4 mb-8">
        <button onClick={() => setActiveTab('coupons')} className="w-8 h-8 flex items-center justify-center text-gray-600 active:scale-90 transition-transform">
          <i className="fas fa-chevron-left text-lg"></i>
        </button>
        <h1 className="text-xl font-bold text-gray-800">收银台</h1>
      </header>

      <div className="flex flex-col items-center py-10 mb-8 border-b border-gray-50">
        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">订单支付金额</p>
        <div className="flex items-baseline gap-1 text-blue-600">
           <span className="text-2xl font-bold amount-font">¥</span>
           <span className="text-5xl font-bold amount-font">{selectedTier?.price || '0.00'}</span>
        </div>
        <p className="text-gray-500 text-[11px] mt-4 font-medium">购买项目：{selectedTier?.label || '会员订阅'}</p>
      </div>

      <div className="flex-1">
         <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 px-2">选择支付方式</h3>
         <div className="space-y-3">
            {[
               { id: 'wechat', name: '微信支付', icon: 'fa-weixin', color: 'text-green-500', bg: 'bg-green-50' },
               { id: 'alipay', name: '支付宝支付', icon: 'fa-alipay', color: 'text-blue-500', bg: 'bg-blue-50' },
               { id: 'bank', name: '银行卡支付', icon: 'fa-credit-card', color: 'text-orange-500', bg: 'bg-orange-50' },
            ].map(method => (
               <div 
                 key={method.id}
                 onClick={() => setPaymentMethodSelection(method.id as any)}
                 className={`flex items-center justify-between p-5 rounded-2xl border transition-all active:scale-[0.98] ${paymentMethodSelection === method.id ? 'border-blue-500 bg-blue-50/20' : 'border-gray-100 bg-white'}`}
               >
                  <div className="flex items-center gap-4">
                     <div className={`w-10 h-10 ${method.bg} ${method.color} rounded-xl flex items-center justify-center text-xl`}>
                        {method.id === 'bank' ? <i className="fas fa-credit-card"></i> : <i className={`fab ${method.icon}`}></i>}
                     </div>
                     <span className="text-sm font-bold text-gray-800">{method.name}</span>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethodSelection === method.id ? 'border-blue-600 bg-blue-600' : 'border-gray-200'}`}>
                     {paymentMethodSelection === method.id && <i className="fas fa-check text-[10px] text-white"></i>}
                  </div>
               </div>
            ))}
         </div>
      </div>

      <div className="mt-auto pt-6">
         <button 
           onClick={() => setShowPasswordInput(true)}
           className="w-full py-4 bg-blue-600 text-white rounded-full font-bold text-lg shadow-xl shadow-blue-100 transition-transform active:scale-95 flex items-center justify-center gap-2"
         >
            <i className="fas fa-shield-check text-sm opacity-60"></i>
            安全支付 ¥{selectedTier?.price || '0.00'}
         </button>
         <p className="text-center text-[10px] text-gray-400 mt-4 px-8 leading-relaxed">
           支付即代表您同意
           <span onClick={() => setViewingAgreement('会员服务协议')} className="text-blue-500 cursor-pointer px-0.5 underline">《会员服务协议》</span> 
           及 
           <span onClick={() => setViewingAgreement('自动续费协议')} className="text-blue-500 cursor-pointer px-0.5 underline">《自动续费协议》</span>
           ，可随时取消。
         </p>
      </div>

      {showPasswordInput && (
        <div className="fixed inset-0 bg-black/60 z-[500] flex items-end justify-center animate-in fade-in duration-200">
           <div className="bg-white w-full max-w-md rounded-t-[2.5rem] p-6 animate-slide-up duration-300 flex flex-col pb-8">
              <div className="flex justify-between items-center mb-6">
                <button onClick={() => {setShowPasswordInput(false); setPaymentPassword('');}} className="text-gray-400 active:scale-90 transition-transform"><i className="fas fa-times text-lg"></i></button>
                <h4 className="font-bold text-base">请输入支付密码</h4>
                <div className="w-8"></div>
              </div>

              <div className="flex flex-col items-center mb-6">
                <p className="text-gray-400 text-[10px] mb-1">好分期 - 会员订阅服务</p>
                <p className="text-2xl font-bold amount-font">¥{selectedTier?.price}</p>
              </div>

              <div className="flex justify-center gap-2.5 mb-8">
                {[0, 1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="w-10 h-10 border border-gray-100 rounded-lg flex items-center justify-center bg-gray-50/50">
                    {paymentPassword.length > i && <div className="w-2.5 h-2.5 bg-gray-800 rounded-full animate-in zoom-in duration-100"></div>}
                  </div>
                ))}
              </div>

              <button 
                onClick={handleConfirmPasswordPayment}
                disabled={paymentPassword.length !== 6}
                className={`w-full py-3.5 rounded-full font-bold text-sm mb-8 transition-all active:scale-[0.98] ${paymentPassword.length === 6 ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-gray-100 text-gray-300'}`}
              >
                确认支付
              </button>

              <div className="grid grid-cols-3 gap-1.5">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((key, i) => (
                  <button 
                    key={i} 
                    disabled={key === ''}
                    onClick={() => key === 'del' ? handleDeleteChar() : handleKeypadClick(key)}
                    className={`h-12 rounded-xl flex items-center justify-center font-bold text-lg active:scale-95 transition-all ${key === '' ? 'bg-transparent cursor-default' : 'bg-white border border-gray-50 shadow-sm hover:bg-gray-50'}`}
                  >
                    {key === 'del' ? <i className="fas fa-backspace text-sm text-gray-400"></i> : key}
                  </button>
                ))}
              </div>
           </div>
        </div>
      )}
    </div>
  );

  const renderProfile = () => (
    <div className="pb-24 animate-in fade-in duration-300 bg-[#F7F9FC] min-h-screen">
      {/* Header with Background */}
      <header className="bg-white px-4 pt-8 pb-10 rounded-b-[2.5rem] shadow-sm relative overflow-hidden">
        {/* Background Decor */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-50/50 rounded-full -translate-y-1/2 translate-x-1/2"></div>
        
        {/* Top bar icons */}
        <div className="flex justify-end gap-5 mb-8 relative z-10">
          <button className="text-gray-400 hover:text-gray-600 transition-colors">
            <i className="fas fa-cog text-xl"></i>
          </button>
          <div className="relative cursor-pointer text-gray-400 hover:text-gray-600 transition-colors" onClick={() => setActiveTab('notifications')}>
            <i className="far fa-bell text-xl"></i>
            {hasUnread && <span className="badge-red">{unreadCount}</span>}
          </div>
        </div>

        {/* User Info */}
        <div className="flex items-center gap-5 relative z-10">
          <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-500 border-2 border-white shadow-md">
            <i className="fas fa-user text-3xl"></i>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-gray-800">{user.name}</h2>
              <span className="bg-blue-50 text-blue-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-100">铂金会员</span>
            </div>
            <p className="text-xs text-gray-400 mt-1 font-medium tracking-wide">138****8888</p>
          </div>
        </div>
      </header>

      {/* Feature List Section */}
      <div className="px-4 -mt-5 relative z-20">
        <div className="bg-white rounded-3xl p-2 shadow-xl shadow-blue-900/5 overflow-hidden">
          {[
            { id: 'bank-cards', label: '银行卡中心', icon: 'fa-credit-card', color: 'text-blue-500', bg: 'bg-blue-50' },
            { id: 'repayment-records', label: '结清证明', icon: 'fa-file-shield', color: 'text-emerald-500', bg: 'bg-emerald-50' },
            { id: 'contracts', label: '合同管理', icon: 'fa-file-contract', color: 'text-orange-500', bg: 'bg-orange-50' },
            { id: 'advisor', label: '消保中心', icon: 'fa-user-shield', color: 'text-rose-500', bg: 'bg-rose-50' },
            { id: 'contracts', label: '合同中心', icon: 'fa-folder-open', color: 'text-purple-500', bg: 'bg-purple-50' },
          ].map((item, i) => (
            <div 
              key={i} 
              onClick={() => setActiveTab(item.id as TabType)}
              className={`flex items-center justify-between p-5 hover:bg-gray-50 active:bg-gray-100 transition-colors cursor-pointer ${i !== 4 ? 'border-b border-gray-50' : ''}`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 ${item.bg} ${item.color} rounded-xl flex items-center justify-center text-lg`}>
                  <i className={`fas ${item.icon}`}></i>
                </div>
                <span className="text-[15px] font-bold text-gray-700">{item.label}</span>
              </div>
              <i className="fas fa-chevron-right text-gray-300 text-xs"></i>
            </div>
          ))}
        </div>
      </div>

      {/* Help Banner */}
      <div className="px-4 mt-6">
        <div className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-3xl p-5 flex items-center justify-between shadow-lg shadow-blue-200">
           <div>
              <p className="text-white font-bold text-sm">需要帮助？</p>
              <p className="text-white/70 text-[10px] mt-1">专属客户经理在线为您解答</p>
           </div>
           <button 
             onClick={() => setActiveTab('service')}
             className="bg-white text-blue-600 px-5 py-2 rounded-full text-xs font-bold shadow-sm active:scale-95 transition-transform"
           >
             立即咨询
           </button>
        </div>
      </div>

      <div className="py-12 text-center">
          <p className="text-[10px] text-gray-300 font-medium">版本号 v2.5.0 | 好分期消费金融</p>
      </div>
    </div>
  );

  // Fix: Add missing render functions for the application UI
  const renderProcessing = () => (
    <div className="fixed inset-0 bg-white/95 z-[1000] flex flex-col items-center justify-center p-8 animate-in fade-in duration-300">
      <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-6"></div>
      <h3 className="text-xl font-bold text-gray-800 mb-2">正在处理中</h3>
      <p className="text-gray-400 text-sm text-center">请勿关闭页面，系统正在安全加密处理您的请求...</p>
    </div>
  );

  const renderSuccess = () => (
    <div className="fixed inset-0 bg-white z-[1000] flex flex-col items-center justify-center p-8 animate-in slide-in-from-bottom duration-500">
      <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 text-5xl mb-8 animate-bounce">
        <i className="fas fa-check-circle"></i>
      </div>
      <h3 className="text-2xl font-bold text-gray-800 mb-2">操作成功</h3>
      <p className="text-gray-400 text-sm text-center mb-12">您的业务已处理完毕，请留意相关账单或短信通知。</p>
      <button 
        onClick={() => { setIsSuccess(false); setActiveTab('home'); }}
        className="w-full py-4 bg-blue-600 text-white rounded-full font-bold shadow-xl shadow-blue-100 active:scale-95 transition-transform"
      >
        返回首页
      </button>
    </div>
  );

  const renderApply = () => (
    <div className="pb-24 pt-6 px-4 animate-in slide-in-from-right duration-300 min-h-screen bg-white">
      <header className="flex items-center gap-4 mb-8">
        <button onClick={() => setActiveTab('home')} className="w-8 h-8 flex items-center justify-center text-gray-600 active:scale-90 transition-transform">
          <i className="fas fa-chevron-left text-lg"></i>
        </button>
        <h1 className="text-xl font-bold text-gray-800">提现借款</h1>
      </header>
      
      <div className="anyihua-card p-6 border border-gray-50 mb-6">
        <p className="text-gray-400 text-xs font-bold uppercase mb-4">借款金额 (元)</p>
        <div className="flex items-baseline gap-1 mb-6">
          <span className="text-3xl font-bold text-gray-800">¥</span>
          <input 
            type="number" 
            value={loanAmount}
            onChange={(e) => handleAmountChange(Number(e.target.value))}
            className="text-5xl font-bold text-blue-600 amount-font w-full focus:outline-none"
          />
        </div>
        <input 
          type="range" 
          min="1000" 
          max="50000" 
          step="100" 
          value={loanAmount}
          onChange={(e) => handleAmountChange(Number(e.target.value))}
          className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600 mb-8"
        />
        <div className="flex justify-between text-[10px] text-gray-400 font-bold px-1">
          <span>1,000</span>
          <span>额度最高 50,000</span>
        </div>
      </div>

      <div className="anyihua-card p-6 border border-gray-50 mb-8">
        <h3 className="text-sm font-bold text-gray-800 mb-6">借款方案</h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center py-2 border-b border-gray-50">
            <span className="text-gray-400 text-xs">借款期限</span>
            <div className="flex gap-2">
              {[6, 12, 24].map(p => (
                <button 
                  key={p} 
                  onClick={() => setLoanPeriod(p)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${loanPeriod === p ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-400'}`}
                >
                  {p}期
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-50">
            <span className="text-gray-400 text-xs">还款方式</span>
            <span className="text-gray-800 font-bold text-xs">{repaymentMethod}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-50">
            <span className="text-gray-400 text-xs">年化利率(单利)</span>
            <span className="text-gray-800 font-bold text-xs">{interestRate}</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-gray-400 text-xs">到账银行卡</span>
            <span className="text-gray-800 font-bold text-xs">{bankAccount}</span>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-3 mb-8 px-2">
        <div 
          onClick={() => setAgreementChecked(!agreementChecked)}
          className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center transition-all ${agreementChecked ? 'bg-blue-600 border-blue-600' : 'border-gray-200'}`}
        >
          {agreementChecked && <i className="fas fa-check text-[10px] text-white"></i>}
        </div>
        <p className="text-[11px] text-gray-400 leading-relaxed">
          我已阅读并同意
          <span className="text-blue-500 underline" onClick={() => setViewingAgreement('个人借款协议')}>《个人借款协议》</span>、
          <span className="text-blue-500 underline" onClick={() => setViewingAgreement('征信查询授权书')}>《征信查询授权书》</span>等全部相关协议。
        </p>
      </div>

      <button 
        disabled={!agreementChecked}
        onClick={handleFinalConfirm}
        className={`w-full py-4 rounded-full font-bold text-lg shadow-xl transition-all active:scale-95 ${agreementChecked ? 'bg-blue-600 text-white shadow-blue-100' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
      >
        确认提现 ¥{loanAmount.toLocaleString()}
      </button>
    </div>
  );

  const renderShortDrama = () => (
    <div className="pb-24 pt-6 px-4 animate-in slide-in-from-right duration-300 min-h-screen bg-black">
      <header className="flex items-center gap-4 mb-8">
        <button onClick={() => setActiveTab('home')} className="w-8 h-8 flex items-center justify-center text-gray-400 active:scale-90 transition-transform">
          <i className="fas fa-chevron-left text-lg"></i>
        </button>
        <h1 className="text-xl font-bold text-white">精选短剧</h1>
      </header>
      <div className="grid grid-cols-2 gap-4">
        {[
          { title: '霸道总裁爱上我', episodes: 80, cover: 'https://images.unsplash.com/photo-1512428559083-a401a3049b75?w=400&q=80' },
          { title: '战神归来：守护家人', episodes: 100, cover: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400&q=80' },
          { title: '逆袭之路', episodes: 50, cover: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=400&q=80' },
          { title: '豪门风云', episodes: 120, cover: 'https://images.unsplash.com/photo-1542204172-3c139556360c?w=400&q=80' },
        ].map((drama, i) => (
          <div key={i} className="bg-gray-900 rounded-2xl overflow-hidden active:scale-95 transition-transform cursor-pointer shadow-lg shadow-black">
            <div className="aspect-[3/4] relative">
              <img src={drama.cover} className="w-full h-full object-cover" />
              <div className="absolute top-2 right-2 bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">HOT</div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="text-xs font-bold line-clamp-1">{drama.title}</p>
                <p className="text-[10px] opacity-60 mt-1">更新至{drama.episodes}集</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderNovelList = () => (
    <div className="pb-24 pt-6 px-4 animate-in slide-in-from-right duration-300 min-h-screen bg-[#FDFBF7]">
      <header className="flex items-center gap-4 mb-8 text-[#5C4033]">
        <button onClick={() => setActiveTab('home')} className="w-8 h-8 flex items-center justify-center active:scale-90 transition-transform">
          <i className="fas fa-chevron-left text-lg"></i>
        </button>
        <h1 className="text-xl font-bold">书旗小说</h1>
      </header>
      <div className="space-y-6">
        {[
          { title: '大唐兴亡录', author: '醉卧沙场', tag: '历史军事', desc: '穿越盛唐，开启不一样的人生。', cover: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&q=80' },
          { title: '剑仙养成手册', author: '青云子', tag: '玄幻修真', desc: '凡人修仙，逆天而行。', cover: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=400&q=80' },
          { title: '都市神医', author: '妙手生花', tag: '都市异能', desc: '银针救人，铁拳除恶。', cover: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&q=80' },
        ].map((novel, i) => (
          <div key={i} className="flex gap-4 p-2 active:bg-gray-100/50 rounded-xl transition-colors cursor-pointer">
            <img src={novel.cover} className="w-20 h-28 object-cover rounded-lg shadow-md" />
            <div className="flex-1 py-1">
              <h3 className="font-bold text-gray-800 mb-1">{novel.title}</h3>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[10px] text-gray-400">{novel.author}</span>
                <span className="bg-amber-100 text-amber-700 text-[9px] px-1.5 py-0.5 rounded-sm">{novel.tag}</span>
              </div>
              <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">{novel.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderNotifications = () => (
    <div className="pb-24 pt-6 px-4 animate-in slide-in-from-right duration-300 min-h-screen bg-[#F7F9FC]">
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button onClick={() => setActiveTab('home')} className="w-8 h-8 flex items-center justify-center text-gray-600 active:scale-90 transition-transform">
            <i className="fas fa-chevron-left text-lg"></i>
          </button>
          <h1 className="text-xl font-bold text-gray-800">通知中心</h1>
        </div>
        <button onClick={handleReadAll} className="text-xs text-blue-600 font-bold">全部已读</button>
      </header>
      <div className="space-y-4">
        {notifications.map(n => (
          <div 
            key={n.id} 
            onClick={() => handleMarkAsRead(n.id)}
            className={`anyihua-card p-4 border border-gray-50 relative overflow-hidden transition-all active:scale-[0.99] ${!n.isRead ? 'bg-blue-50/20' : ''}`}
          >
            {!n.isRead && <div className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-bl-lg"></div>}
            <div className="flex gap-4">
              <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${
                n.type === 'CreditLimit' ? 'bg-blue-100 text-blue-500' : 
                n.type === 'Reminder' ? 'bg-orange-100 text-orange-500' :
                n.type === 'Success' ? 'bg-emerald-100 text-emerald-500' : 'bg-purple-100 text-purple-500'
              }`}>
                <i className={`fas ${
                  n.type === 'CreditLimit' ? 'fa-chart-line' : 
                  n.type === 'Reminder' ? 'fa-clock' :
                  n.type === 'Success' ? 'fa-check' : 'fa-bullhorn'
                }`}></i>
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="text-sm font-bold text-gray-800">{n.title}</h3>
                  <span className="text-[10px] text-gray-400 font-medium">{n.time}</span>
                </div>
                <p className="text-[11px] text-gray-500 leading-relaxed">{n.message}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderService = () => (
    <div className="fixed inset-0 bg-[#F7F9FC] z-[200] flex flex-col animate-in fade-in duration-300">
      <header className="bg-white px-4 pt-8 pb-4 border-b border-gray-50 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => setActiveTab('home')} className="w-8 h-8 flex items-center justify-center text-gray-600 active:scale-90 transition-transform">
            <i className="fas fa-chevron-left text-lg"></i>
          </button>
          <div>
            <h1 className="text-lg font-bold text-gray-800">{isHumanService ? '人工客服小美' : '智能助手'}</h1>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
              <span className="text-[10px] text-gray-400 font-medium">在线为您服务</span>
            </div>
          </div>
        </div>
        {!isHumanService && (
          <button onClick={switchToHuman} className="bg-blue-50 text-blue-600 px-4 py-1.5 rounded-full text-xs font-bold border border-blue-100 active:scale-95 transition-all">转人工</button>
        )}
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide">
        {chatMessages.map((msg, i) => (
          <div key={i} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
            <div className={`flex gap-3 max-w-[85%] ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-white text-sm shadow-sm ${msg.type === 'user' ? 'bg-blue-600' : 'bg-gray-800'}`}>
                <i className={`fas ${msg.type === 'user' ? 'fa-user' : (isHumanService ? 'fa-headset' : 'fa-robot')}`}></i>
              </div>
              <div className={`p-4 rounded-2xl text-[13px] leading-relaxed shadow-sm font-medium ${
                msg.type === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white text-gray-700 rounded-tl-none'
              }`}>
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {isAiTyping && (
          <div className="flex justify-start">
            <div className="flex gap-3 max-w-[85%]">
              <div className="w-9 h-9 shrink-0 rounded-full bg-gray-800 flex items-center justify-center text-white text-sm">
                <i className={`fas ${isHumanService ? 'fa-headset' : 'fa-robot'}`}></i>
              </div>
              <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm flex gap-1">
                <div className="w-1.5 h-1.5 bg-gray-200 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-gray-200 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1.5 h-1.5 bg-gray-200 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-gray-100 shrink-0">
        <div className="flex gap-3 bg-gray-50 rounded-2xl p-2 items-center border border-gray-100 shadow-inner">
          <input 
            type="text" 
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="请输入您的问题..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm px-3 text-gray-700 font-medium"
          />
          <button 
            onClick={handleSendMessage}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all active:scale-90 ${chatInput.trim() ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'}`}
          >
            <i className="fas fa-paper-plane text-sm"></i>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-md mx-auto min-h-screen bg-[#F7F9FC] relative flex flex-col shadow-xl overflow-x-hidden border-x border-gray-100">
      {isProcessing && renderProcessing()}
      {isSuccess && renderSuccess()}
      
      {viewingAgreement && (
        <div className="fixed inset-0 bg-white z-[600] flex flex-col animate-in slide-in-from-bottom duration-300">
          <header className="p-4 flex items-center gap-4 border-b border-gray-50 shrink-0">
            <button onClick={() => setViewingAgreement(null)} className="w-8 h-8 flex items-center justify-center text-gray-600">
              <i className="fas fa-times text-lg"></i>
            </button>
            <h1 className="text-lg font-bold">协议详情预览</h1>
          </header>
          <div className="flex-1 overflow-y-auto p-6 text-sm text-gray-600 leading-relaxed scrollbar-hide">
            <h2 className="text-center font-bold text-gray-800 text-lg mb-6">《{viewingAgreement}》</h2>
            <div className="space-y-4">
              <p>1. 本协议为会员相关服务条款，旨在明确用户在购买会员后的权利、义务及服务范围。</p>
              <p>2. 会员服务一旦购买成功，将在1-3分钟内完成权益下发。如遇到账延迟，请联系客服处理。</p>
              <p>3. 自动续费服务（如开启）将在会员到期前24小时内通过您的默认支付方式自动扣除下一周期的会员费用。</p>
              <p>4. 好分期平台承诺保护用户信息安全，详情请见《隐私保护政策》。</p>
              <div className="h-40"></div>
              <p className="text-right italic">（协议正文完）</p>
            </div>
          </div>
          <div className="p-5 bg-white border-t border-gray-100 shrink-0">
            <button onClick={() => setViewingAgreement(null)} className="w-full py-4 bg-blue-600 text-white rounded-full font-bold">已阅读并返回</button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {activeTab === 'home' && renderHome()}
        {activeTab === 'apply' && renderApply()}
        {activeTab === 'loans' && renderLoans()}
        {activeTab === 'loan-records' && renderLoanRecords()}
        {activeTab === 'repayment-records' && renderRepaymentRecords()}
        {activeTab === 'loan-details' && renderLoanDetails()}
        {activeTab === 'increase-limit' && renderIncreaseLimit()}
        {activeTab === 'welfare-center' && renderWelfareCenter()}
        {activeTab === 'coupons' && renderCoupons()}
        {activeTab === 'cashier' && renderCashier()}
        {activeTab === 'advisor' && renderProfile()}
        {activeTab === 'bank-cards' && renderBankCards()}
        {activeTab === 'contracts' && renderContracts()}
        {activeTab === 'short-drama' && renderShortDrama()}
        {activeTab === 'novel-list' && renderNovelList()}
        {activeTab === 'notifications' && renderNotifications()}
        {activeTab === 'service' && renderService()}
      </div>

      {(activeTab !== 'service' && activeTab !== 'apply' && activeTab !== 'loan-records' && activeTab !== 'repayment-records' && activeTab !== 'loan-details' && activeTab !== 'increase-limit' && activeTab !== 'welfare-center' && activeTab !== 'coupons' && activeTab !== 'short-drama' && activeTab !== 'novel-list' && activeTab !== 'cashier' && activeTab !== 'bank-cards' && activeTab !== 'contracts') && (
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md h-16 bg-white border-t border-gray-100 flex items-center justify-around z-50">
          {[
            { id: 'home', icon: 'fa-house-chimney', label: '首页' },
            { id: 'apply', icon: 'fa-chart-line', label: '借钱' },
            { id: 'loans', icon: 'fa-wallet', label: '还款' },
            { id: 'advisor', icon: 'fa-user', label: '我的' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`flex flex-col items-center justify-center w-1/4 h-full gap-0.5 ${activeTab === tab.id ? 'text-blue-600' : 'text-gray-400'}`}
            >
              <i className={`fas ${tab.icon} text-lg`}></i>
              <span className="text-[10px] font-bold">{tab.label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
};

export default App;
