/**
 * 对话面板控制器
 * 路径: assets/scripts/ui/DialoguePanel.ts
 * 
 * 功能：
 * 1. 显示对话内容
 * 2. 显示回答选项
 * 3. 更新属性显示
 * 4. 播放对话特效
 * 5. 处理用户输入
 */

import { _decorator, Component, Label, Layout, instantiate, Prefab, Button, tween, Vec3, ProgressBar, Sprite, Color, Node, RichText, UITransform, Canvas, director, resources, SpriteFrame, Texture2D } from 'cc';
import { GameContext } from '../gameplay/GameContext';
import { PlayerStats, IPlayerStats } from '../gameplay/PlayerStats';
import { DialogueSystem, IDialogueNode, IAnswerOption } from '../gameplay/DialogueSystem';
import { EventBus } from '../core/EventBus';
import { UIManager, UIEffect } from './UIManager';

const { ccclass, property } = _decorator;

@ccclass('DialoguePanel')
export class DialoguePanel extends Component {
    // 对话文本
    @property(RichText)
    private questionLabel: RichText | null = null;
    
    // 亲戚名称
    @property(Label)
    private relativeNameLabel: Label | null = null;
    
    // 亲戚头像
    @property(Sprite)
    private relativeAvatar: Sprite | null = null;
    
    // 选项容器
    @property(Layout)
    private answerContainer: Layout | null = null;
    
    // 选项按钮预制体
    @property(Prefab)
    private answerButtonPrefab: Prefab | null = null;
    
    // 属性条
    @property(ProgressBar)
    private sanityBar: ProgressBar | null = null;
    
    @property(ProgressBar)
    private reputationBar: ProgressBar | null = null;
    
    // 属性数值
    @property(Label)
    private sanityValueLabel: Label | null = null;
    
    @property(Label)
    private reputationValueLabel: Label | null = null;
    
    @property(Label)
    private redPacketLabel: Label | null = null;
    
    @property(Label)
    private charmLabel: Label | null = null;
    
    // 章节名称
    @property(Label)
    private chapterLabel: Label | null = null;
    
    // 回合数
    @property(Label)
    private roundLabel: Label | null = null;
    
    // Buff图标容器
    @property(Layout)
    private buffContainer: Layout | null = null;
    
    // 低理智警告效果
    @property(Sprite)
    private vignetteEffect: Sprite | null = null;
    
    // 打字机效果速度
    @property
    private typingSpeed: number = 0.05;
    
    private _gameContext: GameContext;
    private _dialogueSystem: DialogueSystem;
    private _isTyping: boolean = false;
    private _typingTimer: number = 0;
    private _currentText: string = '';
    private _currentCharIndex: number = 0;
    
    onLoad() {
        // 如果没有绑定UI节点，动态创建
        if (!this.questionLabel || !this.answerContainer) {
            this.createUI();
        }
        
        this._gameContext = GameContext.instance;
        
        // 订阅属性变化
        EventBus.on(PlayerStats.EVENT_CHANGE, this.onStatsChange, this);
        EventBus.on('buff_added', this.onBuffAdded, this);
        EventBus.on('buff_removed', this.onBuffRemoved, this);
    }
    
    start() {
        // 延迟初始化，确保GameContext已准备好
        this.scheduleOnce(() => {
            if (this._gameContext.playerStats) {
                this._dialogueSystem = this._gameContext.dialogueSystem;
                this.updateStatsDisplay(this._gameContext.playerStats.data);
                this.updateBuffDisplay();
            }
        }, 0.1);
    }
    
    onDestroy() {
        EventBus.offAll(this);
        this.stopTyping();
    }
    
    update(dt: number) {
        // 打字机效果更新
        if (this._isTyping) {
            this._typingTimer += dt;
            if (this._typingTimer >= this.typingSpeed) {
                this._typingTimer = 0;
                this.typeNextChar();
            }
        }
    }
    
    // ==================== 对话显示 ====================
    
    /**
     * 显示对话
     * @param node 对话节点
     */
    public showDialogue(node: IDialogueNode): void {
        if (!node) return;
        
        // 停止之前的打字机效果
        this.stopTyping();
        
        // 设置亲戚信息
        if (this.relativeNameLabel) {
            this.relativeNameLabel.string = this.getRelativeName(node.relativeId);
        }
        
        // 更新头像
        this.updateAvatar(node.relativeId);
        
        // 开始打字机效果
        this.startTyping(node.question);
        
        // 生成选项
        this.generateOptions(node);
        
        // 理智消耗预警
        if (node.pressureCost > 20) {
            this.showHighPressureWarning();
        }
        
        // 更新回合显示
        this.updateRoundDisplay();
    }
    
    /**
     * 开始打字机效果
     */
    private startTyping(text: string): void {
        this._currentText = text;
        this._currentCharIndex = 0;
        this._isTyping = true;
        
        if (this.questionLabel) {
            this.questionLabel.string = '';
        }
    }
    
    /**
     * 打出下一个字符
     */
    private typeNextChar(): void {
        if (this._currentCharIndex >= this._currentText.length) {
            this.stopTyping();
            return;
        }
        
        if (this.questionLabel) {
            const char = this._currentText[this._currentCharIndex];
            this.questionLabel.string += char;
        }
        
        this._currentCharIndex++;
    }
    
    /**
     * 停止打字机效果
     */
    private stopTyping(): void {
        this._isTyping = false;
        this._typingTimer = 0;
        
        // 显示完整文本
        if (this.questionLabel && this._currentText) {
            this.questionLabel.string = this._currentText;
        }
    }
    
    /**
     * 跳过打字机效果
     */
    public skipTyping(): void {
        this.stopTyping();
    }
    
    // ==================== 选项生成 ====================
    
    /**
     * 生成回答选项
     */
    private generateOptions(node: IDialogueNode): void {
        if (!this.answerContainer) return;
        
        // 清空旧选项
        this.answerContainer.node.removeAllChildren();
        
        // 立即更新Layout（清空后）
        this.answerContainer.updateLayout();
        
        // 延迟显示选项（等打字机效果完成）
        const delay = this._currentText.length * this.typingSpeed * 1000;
        
        setTimeout(() => {
            let createdCount = 0;
            node.answers.forEach((answer, index) => {
                // 检查是否满足显示条件
                if (answer.requiredBlessing && 
                    !this._gameContext.hasBuff(answer.requiredBlessing)) {
                    return;
                }
                
                this.createOptionButton(answer, index);
                createdCount++;
            });
            
            // 刷新Layout以正确排列按钮（添加后）
            if (createdCount > 0) {
                this.scheduleOnce(() => {
                    this.answerContainer.updateLayout();
                }, 0);
            }
        }, Math.min(delay, 1000));
    }
    
    /**
     * 创建选项按钮 - 使用图片背景
     */
    private createOptionButton(answer: IAnswerOption, index: number): void {
        if (!this.answerContainer) return;
        
        // 创建按钮节点
        const btnNode = new Node(`AnswerButton_${index}`);
        
        // 设置尺寸
        const uiTransform = btnNode.addComponent(UITransform);
        uiTransform.setContentSize(600, 80);
        
        // 添加按钮组件
        const btn = btnNode.addComponent(Button);
        btn.transition = Button.Transition.SCALE;
        btn.zoomScale = 0.95;
        
        // 根据标签选择对应的UI图片路径 - 使用免费通用UI素材
        const framePaths: { [key: string]: string } = {
            'fight': 'texture/uipack/red_button01.png',      // 红色按钮 - 战斗
            'trick': 'texture/uipack/yellow_button01.png',   // 黄色按钮 - 糊弄
            'honest': 'texture/uipack/green_button01.png',   // 绿色按钮 - 诚实
            'default': 'texture/uipack/grey_button01.png'    // 灰色按钮 - 默认
        };
        
        const framePath = framePaths[answer.tag] || framePaths['default'];
        
        // 添加背景Sprite - 先设置一个默认颜色
        const bgSprite = btnNode.addComponent(Sprite);
        bgSprite.color = this.getTagColor(answer.tag);
        bgSprite.sizeMode = Sprite.SizeMode.CUSTOM;
        
        // 加载图片资源 - 使用 Texture2D 方式
        resources.load(framePath, Texture2D, (err: any, texture: Texture2D) => {
            if (err) {
                console.warn(`[DialoguePanel] 加载图片失败: ${framePath}`, err);
                // 保持默认颜色
            } else {
                console.log(`[DialoguePanel] 图片加载成功: ${framePath}`);
                // 从 Texture2D 创建 SpriteFrame
                const spriteFrame = new SpriteFrame();
                spriteFrame.texture = texture;
                
                // 设置 SpriteFrame 并恢复颜色为白色（让图片原色显示）
                bgSprite.spriteFrame = spriteFrame;
                bgSprite.color = Color.WHITE;
            }
        });
        
        // 绑定点击事件
        btnNode.on(Button.EventType.CLICK, () => {
            this.onAnswerSelected(answer);
        });
        
        // 关键：先添加到容器，再添加子节点
        this.answerContainer.node.addChild(btnNode);
        
        // 创建文字Label
        const labelNode = new Node('Label');
        btnNode.addChild(labelNode);
        labelNode.addComponent(UITransform).setContentSize(550, 60);
        const label = labelNode.addComponent(Label);
        label.string = answer.text;
        label.fontSize = 22;
        label.color = Color.WHITE;
        label.horizontalAlign = Label.HorizontalAlign.CENTER;
        label.overflow = Label.Overflow.SHRINK;
        
        // 入场动画
        btnNode.setPosition(new Vec3(300, 0, 0));
        tween(btnNode)
            .delay(index * 0.1)
            .to(0.3, { position: new Vec3(0, 0, 0) }, { easing: 'backOut' })
            .start();
    }
    
    /**
     * 获取标签对应的颜色（后备方案）
     */
    private getTagColor(tag: string): Color {
        const colors: { [key: string]: Color } = {
            'fight': new Color(180, 30, 30),   // 红色
            'trick': new Color(100, 50, 150),  // 紫色
            'honest': new Color(30, 120, 30),  // 绿色
            'default': new Color(139, 0, 0)    // 深红
        };
        return colors[tag] || colors['default'];
    }
    
    /**
     * 选择回答
     */
    private onAnswerSelected(answer: IAnswerOption): void {
        console.log('[DialoguePanel] 点击选项:', answer.id, answer.text);
        
        // 播放音效
        // AudioManager.instance.playSFX('select');
        
        // 检查是否是章节结束按钮（直接根据按钮ID判断）
        if (answer.id === 'end_continue') {
            console.log('[DialoguePanel] 检测到返回章节选择按钮，准备跳转');
            // 先保存游戏进度
            this.saveChapterProgress();
            console.log('[DialoguePanel] 调用director.loadScene切换到MainMenu');
            // 直接使用director加载场景
            director.loadScene('MainMenu', (err) => {
                if (err) {
                    console.error('[DialoguePanel] 场景切换失败:', err);
                } else {
                    console.log('[DialoguePanel] 场景切换成功');
                }
            });
            return;
        }
        
        // 提交选择
        const result = this._gameContext.selectAnswer(answer.id);
        
        if (result.success) {
            // 播放反馈特效
            this.playOutcomeFeedback(result.outcomes);
            
            // 延迟加载下一条对话
            this.scheduleOnce(() => {
                // 检查是否触发返回菜单事件
                if (result.outcomes?.triggerEvent === 'return_to_menu') {
                    console.log('[DialoguePanel] 触发返回主菜单事件');
                    this.saveChapterProgress();
                    UIManager.instance.switchScene('MainMenu');
                    return;
                }
                
                if (result.outcomes?.ending) {
                    // 触发结局
                    EventBus.emit('game_over', { ending: result.outcomes.ending });
                } else {
                    // 继续下一条
                    const nextNode = this._gameContext.getNextDialogue();
                    if (nextNode) {
                        this.showDialogue(nextNode);
                    } else {
                        // 章节结束
                        EventBus.emit('chapter_complete');
                    }
                }
            }, 1);
        }
    }
    
    /**
     * 保存章节进度
     */
    private saveChapterProgress(): void {
        const saveData = JSON.parse(localStorage.getItem('new_year_save') || '{}');
        if (!saveData.completedChapters) {
            saveData.completedChapters = [];
        }
        if (!saveData.completedChapters.includes(this._gameContext.currentChapter)) {
            saveData.completedChapters.push(this._gameContext.currentChapter);
        }
        saveData.lastRun = null;
        localStorage.setItem('new_year_save', JSON.stringify(saveData));
        console.log('[DialoguePanel] 章节进度已保存');
    }
    
    /**
     * 播放结果反馈
     */
    private playOutcomeFeedback(outcomes: IAnswerOption['outcomes']): void {
        const total = outcomes.reputationDelta + outcomes.sanityDelta;
        
        if (total > 10) {
            // 完美回答
            UIManager.instance.playEffect(UIEffect.PERFECT);
            this.showFloatingText('完美！', Color.YELLOW);
        } else if (total < -5) {
            // 负面结果
            UIManager.instance.playEffect(UIEffect.DAMAGE);
            this.showFloatingText('糟糕...', Color.RED);
        } else {
            // 普通结果
            if (outcomes.reputationDelta > 0) {
                this.showFloatingText(`+${outcomes.reputationDelta} 面子`, Color.GREEN);
            }
        }
        
        // 红包变化
        if (outcomes.redPacketDelta > 0) {
            this.showFloatingText(`+${outcomes.redPacketDelta} 红包`, Color.YELLOW);
        }
    }
    
    /**
     * 显示飘字
     */
    private showFloatingText(text: string, color: Color): void {
        const pos = new Vec3(0, 100, 0);
        UIManager.instance.showFloatingText(text, pos, color);
    }
    
    // ==================== 属性显示 ====================
    
    /**
     * 属性变化回调
     */
    private onStatsChange(stats: IPlayerStats): void {
        this.updateStatsDisplay(stats);
    }
    
    /**
     * 更新属性显示
     */
    private updateStatsDisplay(stats: IPlayerStats): void {
        // 更新进度条
        if (this.sanityBar) {
            this.sanityBar.progress = stats.sanity / 100;
        }
        if (this.reputationBar) {
            this.reputationBar.progress = stats.reputation / 100;
        }
        
        // 更新数值
        if (this.sanityValueLabel) {
            this.sanityValueLabel.string = Math.floor(stats.sanity).toString();
        }
        if (this.reputationValueLabel) {
            this.reputationValueLabel.string = Math.floor(stats.reputation).toString();
        }
        if (this.redPacketLabel) {
            this.redPacketLabel.string = stats.redPacket.toString();
        }
        if (this.charmLabel) {
            this.charmLabel.string = Math.floor(stats.charm * 100) + '%';
        }
        
        // 低理智效果
        if (stats.sanity < 30) {
            this.showLowSanityEffect();
        } else {
            this.hideLowSanityEffect();
        }
    }
    
    /**
     * 更新Buff显示
     */
    private updateBuffDisplay(): void {
        if (!this.buffContainer) return;
        
        this.buffContainer.node.removeAllChildren();
        
        const buffs = this._gameContext.activeBuffs;
        buffs.forEach(buffId => {
            const config = this._gameContext.blessingManager.getBlessing(buffId);
            if (config) {
                const buffNode = new Node('BuffIcon');
                const label = buffNode.addComponent(Label);
                label.string = config.name;
                label.fontSize = 20;
                label.color = Color.YELLOW;
                
                this.buffContainer.node.addChild(buffNode);
            }
        });
    }
    
    /**
     * Buff添加回调
     */
    private onBuffAdded(buffId: string): void {
        this.updateBuffDisplay();
        
        // 显示获得提示
        const config = this._gameContext.blessingManager.getBlessing(buffId);
        if (config) {
            UIManager.instance.showToast(`获得祝福：${config.name}`);
        }
    }
    
    /**
     * Buff移除回调
     */
    private onBuffRemoved(buffId: string): void {
        this.updateBuffDisplay();
    }
    
    /**
     * 更新回合显示
     */
    private updateRoundDisplay(): void {
        if (this.roundLabel) {
            this.roundLabel.string = `回合 ${this._gameContext.currentRound + 1}`;
        }
        if (this.chapterLabel) {
            const chapterNames: { [key: string]: string } = {
                'village': '村中遭遇战',
                'livingroom': '客厅大混战',
                'bedroom': '卧室躲猫猫',
                'dinner': '年夜饭终局'
            };
            this.chapterLabel.string = chapterNames[this._gameContext.currentChapter] || '未知章节';
        }
    }
    
    // ==================== 视觉效果 ====================
    
    /**
     * 显示高压力警告
     */
    private showHighPressureWarning(): void {
        UIManager.instance.showToast('⚠️ 高压力对话！理智消耗增加');
        
        // 屏幕闪烁
        if (this.vignetteEffect) {
            tween(this.vignetteEffect.color)
                .to(0.5, { a: 100 }, { easing: 'bounceInOut' })
                .to(0.5, { a: 0 })
                .start();
        }
    }
    
    /**
     * 显示低理智效果
     */
    private showLowSanityEffect(): void {
        if (this.vignetteEffect) {
            this.vignetteEffect.node.active = true;
            tween(this.vignetteEffect)
                .to(1, { color: new Color(139, 0, 0, 150) })
                .start();
        }
    }
    
    /**
     * 隐藏低理智效果
     */
    private hideLowSanityEffect(): void {
        if (this.vignetteEffect) {
            tween(this.vignetteEffect)
                .to(0.5, { color: new Color(0, 0, 0, 0) })
                .call(() => {
                    this.vignetteEffect.node.active = false;
                })
                .start();
        }
    }
    
    /**
     * 更新头像
     */
    private updateAvatar(relativeId: string): void {
        // 根据亲戚ID加载对应头像
        // 简化处理，实际应该加载SpriteFrame
        if (this.relativeAvatar) {
            // this.relativeAvatar.spriteFrame = ...
        }
    }
    
    /**
     * 获取亲戚名称
     */
    private getRelativeName(relativeId: string): string {
        const names: { [key: string]: string } = {
            'aunt_wang': '王姨妈',
            'neighbor_li': '李大妈',
            'uncle': '舅父',
            'grandpa': '爷爷',
            'cousin': '表弟',
            'system': '系统'
        };
        return names[relativeId] || '神秘亲戚';
    }
    
    // ==================== 动态创建UI ====================
    
    /**
     * 动态创建UI界面
     */
    private createUI(): void {
        console.log('[DialoguePanel] 动态创建UI界面...');
        
        // 创建状态栏
        this.createStatusBar();
        
        // 创建角色区域
        this.createCharacterArea();
        
        // 创建对话框
        this.createDialogueBox();
        
        // 创建选项容器
        this.createAnswerContainer();
        
        console.log('[DialoguePanel] UI界面创建完成');
    }
    
    /**
     * 创建状态栏
     */
    private createStatusBar(): void {
        // 确保父节点是Canvas的子节点
        let parent = this.node.parent;
        if (!parent) return;
        
        const statusBar = new Node('StatusBar');
        parent.addChild(statusBar);
        statusBar.setPosition(0, 550, 0);
        statusBar.addComponent(UITransform).setContentSize(700, 80);
        
        // 理智
        const sanityNode = new Node('SanityLabel');
        statusBar.addChild(sanityNode);
        sanityNode.setPosition(-200, 0, 0);
        sanityNode.addComponent(UITransform).setContentSize(150, 60);
        this.sanityValueLabel = sanityNode.addComponent(Label);
        this.sanityValueLabel.string = '🧠 100';
        this.sanityValueLabel.fontSize = 24;
        this.sanityValueLabel.color = new Color(147, 112, 219);
        this.sanityValueLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        
        // 声望
        const repNode = new Node('ReputationLabel');
        statusBar.addChild(repNode);
        repNode.setPosition(0, 0, 0);
        repNode.addComponent(UITransform).setContentSize(150, 60);
        this.reputationValueLabel = repNode.addComponent(Label);
        this.reputationValueLabel.string = '👑 100';
        this.reputationValueLabel.fontSize = 24;
        this.reputationValueLabel.color = new Color(255, 215, 0);
        this.reputationValueLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        
        // 红包
        const rpNode = new Node('RedPacketLabel');
        statusBar.addChild(rpNode);
        rpNode.setPosition(200, 0, 0);
        rpNode.addComponent(UITransform).setContentSize(150, 60);
        this.redPacketLabel = rpNode.addComponent(Label);
        this.redPacketLabel.string = '🧧 0';
        this.redPacketLabel.fontSize = 24;
        this.redPacketLabel.color = new Color(220, 20, 60);
        this.redPacketLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
    }
    
    /**
     * 创建角色区域
     */
    private createCharacterArea(): void {
        // 角色名
        const nameNode = new Node('RelativeNameLabel');
        this.node.addChild(nameNode);
        nameNode.setPosition(-200, 300, 0);
        nameNode.addComponent(UITransform).setContentSize(200, 50);
        this.relativeNameLabel = nameNode.addComponent(Label);
        this.relativeNameLabel.string = '大伯';
        this.relativeNameLabel.fontSize = 32;
        this.relativeNameLabel.color = new Color(139, 0, 0);
        this.relativeNameLabel.horizontalAlign = Label.HorizontalAlign.LEFT;
        
        // 角色头像
        const avatarNode = new Node('RelativeAvatar');
        this.node.addChild(avatarNode);
        avatarNode.setPosition(0, 200, 0);
        avatarNode.addComponent(UITransform).setContentSize(250, 250);
        this.relativeAvatar = avatarNode.addComponent(Sprite);
        this.relativeAvatar.color = new Color(200, 200, 200);
    }
    
    /**
     * 创建对话框
     */
    private createDialogueBox(): void {
        const boxNode = new Node('DialogueBox');
        this.node.addChild(boxNode);
        boxNode.setPosition(0, -50, 0);
        boxNode.addComponent(UITransform).setContentSize(650, 300);
        const boxSprite = boxNode.addComponent(Sprite);
        boxSprite.color = new Color(255, 248, 220);
        
        // 对话文本
        const textNode = new Node('QuestionLabel');
        boxNode.addChild(textNode);
        textNode.setPosition(0, 0, 0);
        textNode.addComponent(UITransform).setContentSize(600, 250);
        this.questionLabel = textNode.addComponent(RichText);
        this.questionLabel.string = '小明啊，一年不见，在外面混得怎么样？';
        this.questionLabel.fontSize = 26;
        this.questionLabel.color = Color.BLACK;
        this.questionLabel.maxWidth = 600;
    }
    
    /**
     * 创建选项容器
     */
    private createAnswerContainer(): void {
        // 获取Canvas作为父节点
        let canvas = this.node.getComponentInChildren(Canvas);
        if (!canvas) {
            canvas = this.node.parent?.getComponentInChildren(Canvas);
        }
        
        const parent = canvas ? canvas.node : this.node;
        
        const containerNode = new Node('AnswerContainer');
        parent.addChild(containerNode);
        containerNode.setPosition(0, -350, 0);
        containerNode.addComponent(UITransform).setContentSize(650, 400);
        this.answerContainer = containerNode.addComponent(Layout);
        this.answerContainer.type = Layout.Type.VERTICAL;
        this.answerContainer.spacingY = 20;
        
        // 创建示例选项按钮
        for (let i = 0; i < 3; i++) {
            const btnNode = new Node(`AnswerButton_${i}`);
            containerNode.addChild(btnNode);
            btnNode.addComponent(UITransform).setContentSize(600, 70);
            const btnSprite = btnNode.addComponent(Sprite);
            btnSprite.color = new Color(139, 0, 0);
            btnNode.addComponent(Button);
            
            const labelNode = new Node('Label');
            btnNode.addChild(labelNode);
            labelNode.addComponent(UITransform).setContentSize(550, 50);
            const label = labelNode.addComponent(Label);
            label.string = `选项 ${i + 1}`;
            label.fontSize = 22;
            label.color = Color.WHITE;
            label.horizontalAlign = Label.HorizontalAlign.CENTER;
        }
    }
    
    // ==================== 公共接口 ====================
    
    /**
     * 打开商店
     */
    public openShop(): void {
        UIManager.instance.openPanel('ShopPanel');
    }
    
    /**
     * 保存并退出
     */
    public saveAndQuit(): void {
        // 保存游戏
        // SaveManager.saveGame(...);
        UIManager.instance.switchScene('MainMenu');
    }
}