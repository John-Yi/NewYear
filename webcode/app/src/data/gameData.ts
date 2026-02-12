import type { Character, Relative, Question, Buff, Achievement, RelativeType, GameState } from '@/types/game';

// 可选角色
export const characters: Character[] = [
  {
    id: 'graduate',
    name: '应届小白',
    description: '刚毕业的职场新人，属性均衡',
    icon: '🎓',
    stats: {
      charm: 5,
      eloquence: 5,
      patience: 100,
      maxPatience: 100,
      redPackets: 0,
    },
  },
  {
    id: 'worker',
    name: '打工人',
    description: '资深社畜，耐心较高但魅力一般',
    icon: '💼',
    stats: {
      charm: 3,
      eloquence: 6,
      patience: 120,
      maxPatience: 120,
      redPackets: 0,
    },
  },
  {
    id: 'social',
    name: '社交达人',
    description: '魅力出众但耐心有限',
    icon: '✨',
    stats: {
      charm: 8,
      eloquence: 7,
      patience: 80,
      maxPatience: 80,
      redPackets: 0,
    },
  },
  {
    id: 'single',
    name: '大龄单身',
    description: '面对催婚问题有抗性',
    icon: '🐕',
    stats: {
      charm: 4,
      eloquence: 5,
      patience: 90,
      maxPatience: 90,
      redPackets: 0,
    },
  },
];

// 亲戚数据
export const relatives: Relative[] = [
  // 关心型
  { type: 'care', name: '大姑', title: '热心大姑', avatar: '👩', difficulty: 1 },
  { type: 'care', name: '二姨', title: '贴心二姨', avatar: '👵', difficulty: 1 },
  { type: 'care', name: '三舅妈', title: '关心舅妈', avatar: '👩‍🦱', difficulty: 2 },
  // 催婚型
  { type: 'marriage', name: '大姨', title: '催婚大姨', avatar: '👩‍🦳', difficulty: 3 },
  { type: 'marriage', name: '小姑', title: '操心小姑', avatar: '👱‍♀️', difficulty: 3 },
  { type: 'marriage', name: '邻居王阿姨', title: '热心邻居', avatar: '🙋‍♀️', difficulty: 2 },
  // 攀比型
  { type: 'compare', name: '表哥', title: '成功表哥', avatar: '👨‍💼', difficulty: 2 },
  { type: 'compare', name: '堂姐', title: '炫耀堂姐', avatar: '👩‍💼', difficulty: 2 },
  { type: 'compare', name: '远房表弟', title: '攀比表弟', avatar: '🧑', difficulty: 3 },
  // 说教型
  { type: 'preach', name: '大伯', title: '说教大伯', avatar: '👨‍🦳', difficulty: 4 },
  { type: 'preach', name: '舅舅', title: '人生导师舅舅', avatar: '👨', difficulty: 4 },
  { type: 'preach', name: '叔叔', title: '大道理叔叔', avatar: '👨‍🦱', difficulty: 3 },
  // BOSS
  { type: 'boss', name: '妈妈', title: '终极BOSS妈妈', avatar: '👩‍🦱', difficulty: 5 },
  { type: 'boss', name: '爸爸', title: '威严爸爸', avatar: '👨‍🦰', difficulty: 5 },
  { type: 'boss', name: '奶奶', title: '慈祥奶奶', avatar: '👵', difficulty: 4 },
  { type: 'boss', name: '爷爷', title: '严肃爷爷', avatar: '👴', difficulty: 4 },
];

// 问题数据
export const questions: Question[] = [
  // 关心型问题
  {
    id: 'c1',
    relativeType: 'care',
    question: '工作怎么样啊？工资涨了吗？',
    difficulty: 1,
    options: [
      { id: 'c1a', text: '还行吧，够花。', score: 1, redPacket: 10, feedback: '大姑："够花就好，年轻人要节省。"' },
      { id: 'c1b', text: '涨了不少，今年业绩好！', score: 3, redPacket: 20, feedback: '大姑："真不错！有出息！"' },
      { id: 'c1c', text: '别提了，老板抠门。', score: 0, redPacket: 0, feedback: '大姑："哎呀，要不要我帮你介绍工作？"' },
      { id: 'c1d', text: '正在考虑跳槽呢。', score: 2, redPacket: 15, feedback: '大姑："有好的机会就要把握。"' },
    ],
  },
  {
    id: 'c2',
    relativeType: 'care',
    question: '身体怎么样？别太累着自己。',
    difficulty: 1,
    options: [
      { id: 'c2a', text: '挺好的，您也要注意身体。', score: 3, redPacket: 15, feedback: '二姨："这孩子真懂事！"' },
      { id: 'c2b', text: '有点累，工作太忙了。', score: 1, redPacket: 5, feedback: '二姨："年轻人要注意休息啊。"' },
      { id: 'c2c', text: '我天天健身呢！', score: 2, redPacket: 10, feedback: '二姨："身体好最重要！"' },
    ],
  },
  {
    id: 'c3',
    relativeType: 'care',
    question: '在外面吃得习惯吗？',
    difficulty: 1,
    options: [
      { id: 'c3a', text: '还行，就是想念家里的味道。', score: 3, redPacket: 20, feedback: '舅妈："多吃点，舅妈给你做好吃的！"' },
      { id: 'c3b', text: '外卖吃腻了。', score: 1, redPacket: 5, feedback: '舅妈："那正好回来补补！"' },
      { id: 'c3c', text: '我自己会做饭。', score: 2, redPacket: 10, feedback: '舅妈："真能干！"' },
    ],
  },
  // 催婚型问题
  {
    id: 'm1',
    relativeType: 'marriage',
    question: '有对象了吗？什么时候带回来看看？',
    difficulty: 3,
    options: [
      { id: 'm1a', text: '正在找呢，不急。', score: 1, redPacket: 5, feedback: '大姨："都多大了还不急！"' },
      { id: 'm1b', text: '已经有喜欢的人了，在追。', score: 3, redPacket: 20, feedback: '大姨："加油！有消息告诉大姨！"' },
      { id: 'm1c', text: '事业为重，感情随缘。', score: 2, redPacket: 10, feedback: '大姨："事业重要，但也要考虑终身大事啊。"' },
      { id: 'm1d', text: '您先给我介绍一个？', score: 2, redPacket: 15, feedback: '大姨："好！包在大姨身上！"' },
    ],
  },
  {
    id: 'm2',
    relativeType: 'marriage',
    question: '隔壁小李都生二胎了，你什么时候结婚啊？',
    difficulty: 3,
    options: [
      { id: 'm2a', text: '每个人节奏不一样嘛。', score: 2, redPacket: 10, feedback: '小姑："也是，但你也该抓紧了。"' },
      { id: 'm2b', text: '我也想啊，没遇到合适的。', score: 1, redPacket: 5, feedback: '小姑："要求别太高，差不多就行。"' },
      { id: 'm2c', text: '明年就带对象回来！', score: 3, redPacket: 30, feedback: '小姑："真的？那太好了！"' },
    ],
  },
  {
    id: 'm3',
    relativeType: 'marriage',
    question: '你爸妈天天盼着你结婚呢，你怎么想的？',
    difficulty: 3,
    options: [
      { id: 'm3a', text: '我知道，正在努力呢。', score: 2, redPacket: 10, feedback: '邻居王阿姨："加油啊！"' },
      { id: 'm3b', text: '结婚不是买菜，急不来。', score: 1, redPacket: 0, feedback: '邻居王阿姨："你这孩子..."' },
      { id: 'm3c', text: '今年一定带一个回来！', score: 3, redPacket: 25, feedback: '邻居王阿姨："那我就等着喝喜酒了！"' },
    ],
  },
  // 攀比型问题
  {
    id: 'cp1',
    relativeType: 'compare',
    question: '我去年买了套房，你呢？',
    difficulty: 2,
    options: [
      { id: 'cp1a', text: '恭喜恭喜，我还在攒钱。', score: 2, redPacket: 10, feedback: '表哥："加油，房价还会涨的。"' },
      { id: 'cp1b', text: '我也在看了，准备入手。', score: 3, redPacket: 20, feedback: '表哥："有眼光！"' },
      { id: 'cp1c', text: '租房也挺好的，自由。', score: 1, redPacket: 5, feedback: '表哥："还是买房踏实..."' },
    ],
  },
  {
    id: 'cp2',
    relativeType: 'compare',
    question: '我刚换了辆宝马，你开什么车？',
    difficulty: 2,
    options: [
      { id: 'cp2a', text: '我还坐地铁呢，环保。', score: 2, redPacket: 10, feedback: '堂姐："地铁确实方便。"' },
      { id: 'cp2b', text: '准备买呢，在对比。', score: 3, redPacket: 15, feedback: '堂姐："买车要多比较。"' },
      { id: 'cp2c', text: '车是消耗品，我不着急。', score: 1, redPacket: 5, feedback: '堂姐："也是，看个人需求。"' },
    ],
  },
  {
    id: 'cp3',
    relativeType: 'compare',
    question: '我年薪都30万了，你现在多少？',
    difficulty: 3,
    options: [
      { id: 'cp3a', text: '差不多，咱们差不多。', score: 2, redPacket: 15, feedback: '表弟："那不错啊！"' },
      { id: 'cp3b', text: '我还在奋斗中，向您学习。', score: 3, redPacket: 20, feedback: '表弟："客气了，互相学习。"' },
      { id: 'cp3c', text: '工资不重要，开心最重要。', score: 1, redPacket: 5, feedback: '表弟："理想主义..."' },
    ],
  },
  // 说教型问题
  {
    id: 'p1',
    relativeType: 'preach',
    question: '年轻人要脚踏实地，不要好高骛远。',
    difficulty: 4,
    options: [
      { id: 'p1a', text: '您说得对，我记住了。', score: 3, redPacket: 20, feedback: '大伯："孺子可教！"' },
      { id: 'p1b', text: '我也想，但现实很难。', score: 1, redPacket: 5, feedback: '大伯："就是吃不了苦！"' },
      { id: 'p1c', text: '我在努力，您放心。', score: 2, redPacket: 10, feedback: '大伯："要付诸行动。"' },
    ],
  },
  {
    id: 'p2',
    relativeType: 'preach',
    question: '现在的年轻人就是太浮躁，不像我们那时候...',
    difficulty: 4,
    options: [
      { id: 'p2a', text: '时代不同了，各有各的难。', score: 1, redPacket: 0, feedback: '舅舅："借口！"' },
      { id: 'p2b', text: '您那辈确实辛苦，我们要学习。', score: 3, redPacket: 25, feedback: '舅舅："明白就好！"' },
      { id: 'p2c', text: '我也在努力适应这个社会。', score: 2, redPacket: 10, feedback: '舅舅："要踏实。"' },
    ],
  },
  {
    id: 'p3',
    relativeType: 'preach',
    question: '你要懂得感恩，父母养你不容易。',
    difficulty: 3,
    options: [
      { id: 'p3a', text: '我知道，我会好好孝顺的。', score: 3, redPacket: 20, feedback: '叔叔："好孩子！"' },
      { id: 'p3b', text: '我每个月都寄钱回家。', score: 3, redPacket: 25, feedback: '叔叔："有孝心！"' },
      { id: 'p3c', text: '他们确实管得有点多...', score: 0, redPacket: 0, feedback: '叔叔："你这孩子怎么说这种话！"' },
    ],
  },
  // BOSS级问题
  {
    id: 'b1',
    relativeType: 'boss',
    question: '你什么时候让我们抱孙子？',
    difficulty: 5,
    options: [
      { id: 'b1a', text: '妈，我在找了，别急。', score: 2, redPacket: 10, feedback: '妈妈："每次都这么说！"' },
      { id: 'b1b', text: '明年一定给您带个儿媳妇回来！', score: 3, redPacket: 50, feedback: '妈妈："这可是你说的！"' },
      { id: 'b1c', text: '我一个人挺好的。', score: 0, redPacket: 0, feedback: '妈妈："你气死我了！"' },
    ],
  },
  {
    id: 'b2',
    relativeType: 'boss',
    question: '工作那么辛苦，不如回来考公务员？',
    difficulty: 5,
    options: [
      { id: 'b2a', text: '爸，我想在外面闯闯。', score: 1, redPacket: 5, feedback: '爸爸："闯什么闯，不稳定！"' },
      { id: 'b2b', text: '我考虑考虑。', score: 2, redPacket: 15, feedback: '爸爸："要认真考虑。"' },
      { id: 'b2c', text: '我现在发展挺好的，您放心。', score: 3, redPacket: 30, feedback: '爸爸："好吧，你自己把握。"' },
    ],
  },
  {
    id: 'b3',
    relativeType: 'boss',
    question: '奶奶就想看你成家，这是奶奶的心愿...',
    difficulty: 4,
    options: [
      { id: 'b3a', text: '奶奶，我一定努力！', score: 3, redPacket: 40, feedback: '奶奶："好孩子，奶奶等你好消息。"' },
      { id: 'b3b', text: '缘分到了自然就有了。', score: 2, redPacket: 20, feedback: '奶奶："奶奶怕等不到啊..."' },
      { id: 'b3c', text: '现在年轻人结婚都晚。', score: 1, redPacket: 10, feedback: '奶奶："唉..."' },
    ],
  },
  {
    id: 'b4',
    relativeType: 'boss',
    question: '你在外面有没有学坏？有没有乱花钱？',
    difficulty: 4,
    options: [
      { id: 'b4a', text: '爷爷，我很自律的。', score: 3, redPacket: 30, feedback: '爷爷："好，要洁身自好。"' },
      { id: 'b4b', text: '我都存着呢，没乱花。', score: 3, redPacket: 35, feedback: '爷爷："会持家，不错。"' },
      { id: 'b4c', text: '偶尔和朋友聚聚。', score: 1, redPacket: 10, feedback: '爷爷："少去那些地方。"' },
    ],
  },
];

// Buff数据
export const buffs: Buff[] = [
  {
    id: 'thick-skin',
    name: '厚脸皮',
    description: '回答错误时耐心只减少1点（原为2点）',
    icon: '🛡️',
    rarity: 'common',
    effect: { type: 'patience', value: 1 },
  },
  {
    id: 'eloquence',
    name: '话术大师',
    description: '口才+3，回答得分+1',
    icon: '🗣️',
    rarity: 'common',
    effect: { type: 'eloquence', value: 3 },
  },
  {
    id: 'charm',
    name: '魅力四射',
    description: '魅力值+5，降低问题难度',
    icon: '✨',
    rarity: 'common',
    effect: { type: 'charm', value: 5 },
  },
  {
    id: 'skip',
    name: '转移话题',
    description: '可以跳过1个问题（自动过关）',
    icon: '🏃',
    rarity: 'rare',
    effect: { type: 'skip', value: 1 },
  },
  {
    id: 'redpacket',
    name: '红包收割机',
    description: '每次正确回答额外获得10红包',
    icon: '🧧',
    rarity: 'rare',
    effect: { type: 'redPacket', value: 10 },
  },
  {
    id: 'silence',
    name: '反客为主',
    description: '25%概率让亲戚无话可说（直接过关）',
    icon: '😶',
    rarity: 'rare',
    effect: { type: 'silence', value: 25 },
  },
  {
    id: 'reduce-diff',
    name: '装傻充愣',
    description: '所有问题难度-1',
    icon: '😅',
    rarity: 'epic',
    effect: { type: 'reduceDifficulty', value: 1 },
  },
  {
    id: 'emergency',
    name: '紧急呼叫',
    description: '耐心低于30%时自动回复20%',
    icon: '📞',
    rarity: 'epic',
    effect: { type: 'emergency', value: 20 },
  },
  {
    id: 'lucky-star',
    name: '幸运星',
    description: '所有属性+2',
    icon: '⭐',
    rarity: 'legendary',
    effect: { type: 'charm', value: 2 },
  },
];

// 成就数据
export const achievements: Achievement[] = [
  {
    id: 'social-anxiety',
    title: '社交恐惧症患者',
    description: '失败且耐心低于20',
    condition: (gs: GameState) => gs.phase === 'game-over' && gs.stats.patience < 20,
  },
  {
    id: 'barely-made',
    title: '勉强过关',
    description: '通关但耐心低于30',
    condition: (gs: GameState) => gs.phase === 'victory' && gs.stats.patience < 30,
  },
  {
    id: 'easy-going',
    title: '游刃有余',
    description: '通关且耐心高于50',
    condition: (gs: GameState) => gs.phase === 'victory' && gs.stats.patience > 50,
  },
  {
    id: 'relative-killer',
    title: '亲戚杀手',
    description: '通关且获得5个以上Buff',
    condition: (gs: GameState) => gs.phase === 'victory' && gs.buffs.length >= 5,
  },
  {
    id: 'perfect',
    title: '完美应对',
    description: '通关且正确率100%',
    condition: (gs: GameState) => gs.phase === 'victory' && gs.correctCount === gs.totalAnswered && gs.totalAnswered > 0,
  },
  {
    id: 'rich',
    title: '红包达人',
    description: '通关时红包超过200',
    condition: (gs: GameState) => gs.phase === 'victory' && gs.stats.redPackets >= 200,
  },
];

// 获取随机问题
export function getRandomQuestion(relativeType: RelativeType): Question {
  const typeQuestions = questions.filter(q => q.relativeType === relativeType);
  const randomIndex = Math.floor(Math.random() * typeQuestions.length);
  return typeQuestions[randomIndex];
}

// 获取随机亲戚
export function getRandomRelative(difficulty: number): Relative {
  // 根据难度筛选亲戚
  const filteredRelatives = relatives.filter(r => Math.abs(r.difficulty - difficulty) <= 1);
  const randomIndex = Math.floor(Math.random() * filteredRelatives.length);
  return filteredRelatives[randomIndex];
}

// 获取随机Buff（3选1）
export function getRandomBuffs(count: number = 3): Buff[] {
  const shuffled = [...buffs].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

// 计算获得称号
export function getAchievement(gameState: GameState): string {
  for (const achievement of achievements) {
    if (achievement.condition(gameState)) {
      return achievement.title;
    }
  }
  return '普通玩家';
}
