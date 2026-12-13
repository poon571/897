export const goals = [
  { name:"เมล็ดงอก", seeds:1, baht:1000 },
  { name:"ทุ่งข้าวเขียว", seeds:10, baht:3000 },
  { name:"บ้านหลังแรก", seeds:25, baht:5000 },
  { name:"หมู่บ้านรุ่งเรือง", seeds:50, baht:10000 },
  { name:"เทศกาลเก็บเกี่ยว", seeds:100, baht:20000 }
];
export const farmLevel = seeds => goals.filter(g=>seeds>=g.seeds).length;
