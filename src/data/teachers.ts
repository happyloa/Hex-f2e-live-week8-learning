export interface Teacher {
  id: string;
  name: string;
  title: string;
  bio: string[];
  students: number;
  favorites: number;
  rating: number;
  reviews: number;
  /** 首頁「頂尖講師」卡片上的領域 */
  field?: string;
}

export const teachers: Teacher[] = [
  {
    id: "hexschool",
    name: "六角學院",
    title: "線上程式開發學習單位",
    bio: [
      "六角學院 是一所線上程式開發學習單位，目前已累積 20,000 名學員，讓更多人藉由線上學習在職涯規劃上有更多的選擇是我們的使命是，如果您贊同我們的理念，歡迎加入六角。",
      "我們將深入了解您想發展的領域，每位實習生我們都會量身打造專屬於您的舞台，並讓您實際瞭解公司營運 Know how。",
    ],
    students: 20218,
    favorites: 8463,
    rating: 4.9,
    reviews: 13208,
  },
  {
    id: "kelly-hsu",
    name: "Kelly Hsu",
    title: "內容創作者、前端講師",
    bio: [
      "Kelly 寫了八年的部落格，後來自學程式轉職，現在同時教寫作和網頁開發。兩門看起來不相干的課，教法其實一樣：先做出一個小成品，再回頭補觀念。",
      "課程附練習題與參考答案，卡關時可以在課程討論區發問。",
    ],
    students: 9860,
    favorites: 3120,
    rating: 4,
    reviews: 333,
  },
  {
    id: "mr-robert",
    name: "Mr. Robert",
    title: "樂理講師、鋼琴演奏者",
    field: "音樂創作",
    bio: [
      "Robert 的線上課程深受學生喜愛。他的教學方法生動有趣，能夠深入淺出地講解複雜的音樂理論，並結合實際演奏技巧，使學生能夠快速進步。",
    ],
    students: 4120,
    favorites: 1580,
    rating: 4,
    reviews: 333,
  },
  {
    id: "kelly-beck",
    name: "Kelly Beck",
    title: "英文寫作講師",
    field: "英文寫作",
    bio: [
      "Kelly 的教學方式靈活且富有創意，能夠有效提升學生的寫作技巧和自信心。Kelly 注重實用性，針對學生的需求量身打造教學內容，並提供具體的反饋和建議。",
    ],
    students: 3860,
    favorites: 1204,
    rating: 4.8,
    reviews: 281,
  },
  {
    id: "k-lee",
    name: "K. Lee",
    title: "吉他手、樂團製作人",
    field: "音樂創作",
    bio: [
      "K. Lee 的教學風格親切且耐心，能夠循序漸進地引導學生進入樂團的世界。學生們紛紛表示，K. Lee 的課程讓他們對音樂產生了濃厚的興趣！",
    ],
    students: 7430,
    favorites: 2915,
    rating: 4.8,
    reviews: 1245,
  },
  {
    id: "devon-lane",
    name: "Devon Lane",
    title: "自由接案工程師",
    bio: [
      "Devon 接案六年，經手過電商、活動頁和內部系統。課程以實際案子為範例，從需求訪談、估時到交付都會講到。",
    ],
    students: 3394,
    favorites: 1126,
    rating: 4,
    reviews: 333,
  },
  {
    id: "jenny-cooper",
    name: "Jenny Cooper",
    title: "資深全端工程師",
    bio: [
      "Jenny 負責過多個後端服務的設計與維運，擅長把資料庫、API 和部署串成一條完整的學習路線，每個章節都有可以執行的範例。",
    ],
    students: 3394,
    favorites: 1342,
    rating: 4,
    reviews: 333,
  },
  {
    id: "johnny-khan",
    name: "Johnny Khan",
    title: "矽谷軟體工程師",
    bio: [
      "Johnny 在矽谷從事資料平台開發，課程著重演算法與資料處理的實作，也會分享技術面試時常被問到的題目。",
    ],
    students: 3394,
    favorites: 1518,
    rating: 4,
    reviews: 333,
  },
  {
    id: "annie-lin",
    name: "Annie Lin",
    title: "資深前端工程師",
    bio: [
      "Annie 專注在前端架構與使用者介面，帶過多個產品團隊。她習慣用瀏覽器開發工具逐步拆解畫面，讓學員看懂每一行樣式的作用。",
    ],
    students: 3394,
    favorites: 1467,
    rating: 4,
    reviews: 333,
  },
  {
    id: "xi-jie",
    name: "希姐帶你吃",
    title: "蔬食料理作家",
    bio: [
      "希姐吃素十五年，喜歡用市場買得到的當季食材做料理。她的食譜步驟少、份量清楚，第一次下廚也能照著做。",
    ],
    students: 1397,
    favorites: 684,
    rating: 4.7,
    reviews: 206,
  },
  {
    id: "k-dee",
    name: "K.Dee",
    title: "音樂製作人",
    bio: [
      "K.Dee 做過廣告配樂，也幫獨立樂團錄音。課程從一台電腦和一副耳機開始，示範怎麼把哼出來的旋律做成完整的歌。",
    ],
    students: 1120,
    favorites: 530,
    rating: 4.6,
    reviews: 148,
  },
  {
    id: "mikeeee",
    name: "Mikeeee",
    title: "商業攝影師",
    bio: [
      "Mikeeee 主要拍攝餐飲與商品，客戶多半是小店家。他會示範怎麼用簡單的燈光和手邊的道具，拍出能直接上架的照片。",
    ],
    students: 1290,
    favorites: 612,
    rating: 4.6,
    reviews: 173,
  },
];

export function getTeacher(id: string): Teacher {
  const teacher = teachers.find((item) => item.id === id);
  if (!teacher) throw new Error(`找不到講師：${id}`);
  return teacher;
}
