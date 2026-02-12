/**
 * 场景搭建工具 - Cocos Creator扩展
 * 在菜单栏添加SceneSetup选项
 */

const { createNode, createComponent } = require('@cocos/creator-types');

module.exports = {
    load() {
        console.log('[SceneSetup] 扩展已加载');
    },

    unload() {
        console.log('[SceneSetup] 扩展已卸载');
    },

    methods: {
        createBootstrap() {
            console.log('[SceneSetup] 创建Bootstrap场景...');
            
            // 获取当前场景
            const scene = cc.director.getScene();
            if (!scene) {
                console.error('[SceneSetup] 没有打开的场景');
                return;
            }

            // 创建Canvas
            const canvasNode = new cc.Node('Canvas');
            scene.addChild(canvasNode);
            canvasNode.addComponent(cc.Canvas);
            const uiTransform = canvasNode.addComponent(cc.UITransform);
            uiTransform.setContentSize(750, 1334);

            // 创建背景
            const bgNode = new cc.Node('Background');
            canvasNode.addChild(bgNode);
            bgNode.addComponent(cc.UITransform).setContentSize(750, 1334);
            bgNode.addComponent(cc.Sprite).color = cc.Color.RED;

            // 创建状态文字
            const labelNode = new cc.Node('StatusLabel');
            canvasNode.addChild(labelNode);
            labelNode.setPosition(0, -150, 0);
            labelNode.addComponent(cc.UITransform).setContentSize(300, 50);
            const label = labelNode.addComponent(cc.Label);
            label.string = '正在加载...';
            label.fontSize = 30;
            label.color = cc.Color.WHITE;

            console.log('[SceneSetup] Bootstrap场景创建完成！请保存场景。');
        },

        createMainMenu() {
            console.log('[SceneSetup] 创建MainMenu场景...');
            
            const scene = cc.director.getScene();
            if (!scene) return;

            const canvasNode = new cc.Node('Canvas');
            scene.addChild(canvasNode);
            canvasNode.addComponent(cc.Canvas);
            canvasNode.addComponent(cc.UITransform).setContentSize(750, 1334);

            // 标题
            const titleNode = new cc.Node('TitleLabel');
            canvasNode.addChild(titleNode);
            titleNode.setPosition(0, 400, 0);
            titleNode.addComponent(cc.UITransform).setContentSize(600, 100);
            const titleLabel = titleNode.addComponent(cc.Label);
            titleLabel.string = '🧧 过年模拟器 🧧';
            titleLabel.fontSize = 60;
            titleLabel.color = cc.Color.YELLOW;

            console.log('[SceneSetup] MainMenu场景创建完成！请保存场景。');
        },

        createGameplay() {
            console.log('[SceneSetup] 创建Gameplay场景...');
            
            const scene = cc.director.getScene();
            if (!scene) return;

            const canvasNode = new cc.Node('Canvas');
            scene.addChild(canvasNode);
            canvasNode.addComponent(cc.Canvas);
            canvasNode.addComponent(cc.UITransform).setContentSize(750, 1334);

            // 状态栏
            const topBar = new cc.Node('TopBar');
            canvasNode.addChild(topBar);
            topBar.setPosition(0, 550, 0);
            topBar.addComponent(cc.UITransform).setContentSize(700, 80);

            // 声望
            const repNode = new cc.Node('ReputationLabel');
            topBar.addChild(repNode);
            repNode.setPosition(-200, 0, 0);
            repNode.addComponent(cc.UITransform).setContentSize(150, 60);
            const repLabel = repNode.addComponent(cc.Label);
            repLabel.string = '👑 100';
            repLabel.fontSize = 24;

            // 对话框
            const boxNode = new cc.Node('DialogueBox');
            canvasNode.addChild(boxNode);
            boxNode.setPosition(0, -150, 0);
            boxNode.addComponent(cc.UITransform).setContentSize(650, 250);
            boxNode.addComponent(cc.Sprite).color = new cc.Color(255, 248, 220);

            console.log('[SceneSetup] Gameplay场景创建完成！请保存场景。');
        },

        createBlessingSelect() {
            console.log('[SceneSetup] 创建BlessingSelect场景...');
            
            const scene = cc.director.getScene();
            if (!scene) return;

            const canvasNode = new cc.Node('Canvas');
            scene.addChild(canvasNode);
            canvasNode.addComponent(cc.Canvas);
            canvasNode.addComponent(cc.UITransform).setContentSize(750, 1334);

            // 标题
            const titleNode = new cc.Node('TitleLabel');
            canvasNode.addChild(titleNode);
            titleNode.setPosition(0, 450, 0);
            titleNode.addComponent(cc.UITransform).setContentSize(600, 80);
            const titleLabel = titleNode.addComponent(cc.Label);
            titleLabel.string = '选择你的祝福';
            titleLabel.fontSize = 50;
            titleLabel.color = cc.Color.YELLOW;

            console.log('[SceneSetup] BlessingSelect场景创建完成！请保存场景。');
        }
    }
};
