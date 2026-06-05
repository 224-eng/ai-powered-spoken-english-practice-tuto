# 添加 AI 隐性纠错回复

## 功能描述
本PR实现AI隐性纠错功能。当用户说错语法时，AI不会直接指出错误，而是在回复中自然地复述正确表达，让用户在对话中潜移默化地学习正确用法。

## 实现思路
- 在对话回复API的system prompt中添加隐性纠错指令
- 指导AI：当用户出现语法或词汇错误时，不要直接指出
- 而是在回复中自然地融入正确表达
- 例如：用户说 "I goed to school"，AI回复 "Oh, you went to school? That's great!"

## 测试方式
1. 执行 `npm run dev` 启动开发服务器
2. 开始一次对话练习
3. 故意说一些有语法错误的英语句子，如：
   - "I goed to school yesterday"
   - "She don't like it"
   - "I have went to the store"
4. 验证AI不会直接说"你语法错了"
5. 验证AI在回复中自然地使用了正确的表达（went, doesn't, have gone）
