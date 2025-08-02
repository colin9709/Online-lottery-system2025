class LotterySystem {
    constructor() {
        this.participants = [];
        this.winners = []; // 存储历史中奖者
        this.isDrawing = false;
        this.animationInterval = null;
        this.continuousAnimationInterval = null;
        this.initElements();
        this.bindEvents();
    }

    initElements() {
        this.participantInput = document.getElementById('participantInput');
        this.addBtn = document.getElementById('addBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.importBtn = document.getElementById('importBtn');
        this.importFile = document.getElementById('importFile');
        this.participantsList = document.getElementById('participantsList');
        this.historyList = document.getElementById('historyList'); // 历史记录列表
        this.countElement = document.getElementById('count');
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn'); // 停止按钮
        this.resetBtn = document.getElementById('resetBtn');
        this.winnerModal = document.getElementById('winnerModal');
        this.winnerName = document.getElementById('winnerName');
        this.closeModal = document.querySelector('.close');
        this.closeModalBtn = document.getElementById('closeModalBtn');
        this.reLotteryBtn = document.getElementById('reLotteryBtn');
    }

    bindEvents() {
        this.addBtn.addEventListener('click', () => this.addParticipant());
        this.participantInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addParticipant();
        });
        this.clearBtn.addEventListener('click', () => this.clearParticipants());
        this.startBtn.addEventListener('click', () => this.startLottery());
        this.stopBtn.addEventListener('click', () => this.stopLottery()); // 绑定停止按钮事件
        this.resetBtn.addEventListener('click', () => this.resetLottery());
        
        // 导入Excel相关事件
        this.uploadListBtn = document.getElementById('uploadList');
        this.importFile.addEventListener('change', (e) => this.handleFileImport(e));
        this.uploadListBtn.addEventListener('click', () => {
            this.importFile.click();
            // 点击后隐藏下拉菜单
            document.getElementById('importDropdown').style.display = 'none';
        });
        
        // 点击导入按钮时切换下拉菜单显示状态
        this.importBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // 阻止事件冒泡
            const dropdown = document.getElementById('importDropdown');
            const isDisplayed = dropdown.style.display === 'block';
            dropdown.style.display = isDisplayed ? 'none' : 'block';
        });
        
        // 点击下载模板后隐藏下拉菜单
        document.getElementById('downloadTemplate').addEventListener('click', () => {
            document.getElementById('importDropdown').style.display = 'none';
        });
        
        // 点击页面其他地方时隐藏下拉菜单
        document.addEventListener('click', (e) => {
            const dropdown = document.getElementById('importDropdown');
            const importBtn = document.getElementById('importBtn');
            if (e.target !== importBtn && !importBtn.contains(e.target) && 
                e.target.id !== 'uploadList' && e.target.id !== 'downloadTemplate') {
                dropdown.style.display = 'none';
            }
        });
        
        // 浮窗相关事件
        this.closeModal.addEventListener('click', () => this.closeWinnerModal());
        this.closeModalBtn.addEventListener('click', () => this.closeWinnerModal());
        this.reLotteryBtn.addEventListener('click', () => this.reLottery());
        
        // 点击模态框外部关闭
        window.addEventListener('click', (e) => {
            if (e.target === this.winnerModal) {
                this.closeWinnerModal();
            }
        });
    }

    addParticipant() {
        const name = this.participantInput.value.trim();
        if (name && !this.participants.includes(name)) {
            this.participants.push(name);
            this.participantInput.value = '';
            this.updateParticipantsList();
        } else if (this.participants.includes(name)) {
            alert('该参与者已存在！');
        }
    }

    clearParticipants() {
        // 检查是否没有任何数据需要清空
        if (this.participants.length === 0 && this.winners.length === 0) {
            alert('当前没有数据需要清空！');
            return;
        }
        
        if (confirm('确定要清空所有参与者和历史中奖记录吗？')) {
            // 清空参与者列表
            this.participants = [];
            this.updateParticipantsList();
            
            // 清空历史中奖记录
            this.winners = [];
            this.updateHistoryList();
            
            // 停止连续动画
            this.stopContinuousAnimation();
        }
    }

    updateParticipantsList() {
        this.participantsList.innerHTML = '';
        this.participants.forEach(participant => {
            const participantElement = document.createElement('div');
            participantElement.className = 'participant';
            participantElement.textContent = participant;
            this.participantsList.appendChild(participantElement);
        });
        this.countElement.textContent = this.participants.length;
    }

    // 更新历史中奖记录列表
    updateHistoryList() {
        this.historyList.innerHTML = '';
        this.winners.forEach(winner => {
            const historyElement = document.createElement('div');
            historyElement.className = 'history-item';
            historyElement.textContent = winner;
            this.historyList.appendChild(historyElement);
        });
    }

    startLottery() {
        if (this.participants.length < 1) {
            alert('至少需要一个参与者才能进行抽奖！');
            return;
        }

        if (this.participants.length < 2) {
            alert('至少需要两个参与者才能进行抽奖！');
            return;
        }

        this.isDrawing = true;
        this.startBtn.disabled = true;
        this.startBtn.style.display = 'none';
        this.stopBtn.style.display = 'inline-block'; // 显示停止按钮

        // 停止连续动画（如果正在运行）
        this.stopContinuousAnimation();

        // 开始动画效果
        let currentIndex = 0;
        const participantElements = document.querySelectorAll('.participant');
        
        this.animationInterval = setInterval(() => {
            // 清除之前的选择效果
            participantElements.forEach(el => el.classList.remove('selected'));
            
            // 添加当前选择效果
            participantElements[currentIndex].classList.add('selected');
            
            // 更新索引
            currentIndex = (currentIndex + 1) % participantElements.length;
        }, 100);
    }

    // 停止抽奖
    stopLottery() {
        if (!this.isDrawing) return;
        
        clearInterval(this.animationInterval);
        
        // 随机选择中奖者
        const winnerIndex = Math.floor(Math.random() * this.participants.length);
        const winner = this.participants[winnerIndex];
        
        // 高亮显示中奖者
        const participantElements = document.querySelectorAll('.participant');
        participantElements.forEach(el => el.classList.remove('selected'));
        
        // 找到中奖者的DOM元素并高亮
        for (let i = 0; i < this.participants.length; i++) {
            if (this.participants[i] === winner) {
                participantElements[i].classList.add('selected');
                break;
            }
        }
        
        // 添加到中奖历史
        this.winners.push(winner);
        this.updateHistoryList();
        
        // 显示中奖结果
        setTimeout(() => {
            this.winnerName.textContent = winner;
            this.winnerModal.style.display = 'block';
            this.resetBtn.style.display = 'inline-block';
            this.stopBtn.style.display = 'none';
            this.isDrawing = false;
            
            // 从参与者列表中移除中奖者，避免重复中奖
            this.participants = this.participants.filter(participant => participant !== winner);
            this.updateParticipantsList();
        }, 500);
    }

    resetLottery() {
        // 重置界面
        const participantElements = document.querySelectorAll('.participant');
        participantElements.forEach(el => el.classList.remove('selected'));
        
        this.resetBtn.style.display = 'none';
        this.startBtn.style.display = 'inline-block';
        this.startBtn.disabled = false;
        this.stopBtn.style.display = 'none'; // 隐藏停止按钮
        
        // 开始连续动画
        this.startContinuousAnimation();
    }

    closeWinnerModal() {
        this.winnerModal.style.display = 'none';
        this.resetLottery();
    }

    reLottery() {
        this.winnerModal.style.display = 'none';
        this.resetLottery();
    }

    startContinuousAnimation() {
        // 如果参与者列表为空或正在抽奖中，则不启动连续动画
        if (this.participants.length < 2 || this.isDrawing) return;
        
        // 停止已有的连续动画
        this.stopContinuousAnimation();
        
        // 开始连续动画
        let currentIndex = 0;
        const participantElements = document.querySelectorAll('.participant');
        
        this.continuousAnimationInterval = setInterval(() => {
            // 清除之前的选择效果
            participantElements.forEach(el => el.classList.remove('selected'));
            
            // 添加当前选择效果
            participantElements[currentIndex].classList.add('selected');
            
            // 更新索引
            currentIndex = (currentIndex + 1) % participantElements.length;
        }, 200);
    }

    stopContinuousAnimation() {
        if (this.continuousAnimationInterval) {
            clearInterval(this.continuousAnimationInterval);
            this.continuousAnimationInterval = null;
            
            // 清除所有选中效果
            const participantElements = document.querySelectorAll('.participant');
            participantElements.forEach(el => el.classList.remove('selected'));
        }
    }

    handleFileImport(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                
                // 获取第一个工作表
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];
                
                // 将工作表转换为JSON
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
                
                // 提取姓名（假设姓名在第一列）
                const importedNames = [];
                for (let i = 0; i < jsonData.length; i++) {
                    const row = jsonData[i];
                    if (row && row[0]) {
                        // 处理不同数据类型的情况
                        let name;
                        if (typeof row[0] === 'string') {
                            name = row[0].trim();
                        } else {
                            name = String(row[0]).trim();
                        }
                        
                        // 过滤掉列标题"姓名"
                        if (name === '姓名') {
                            continue;
                        }
                        
                        // 确保不是空字符串并且不重复
                        if (name && !this.participants.includes(name) && !importedNames.includes(name)) {
                            // 过滤掉无效的姓名（如纯数字、特殊字符等）
                            if (name.length > 0 && !/^\s*$/.test(name)) {
                                importedNames.push(name);
                            }
                        }
                    }
                }
                
                // 添加到参与者列表
                if (importedNames.length > 0) {
                    this.participants = this.participants.concat(importedNames);
                    this.updateParticipantsList();
                    alert(`成功导入 ${importedNames.length} 个参与者！`);
                } else {
                    alert('没有找到有效的姓名数据。');
                }
                
                // 清空文件输入框
                this.importFile.value = '';
            } catch (error) {
                console.error('文件解析错误:', error);
                alert('文件解析失败，请确保选择的是有效的Excel文件。');
            }
        };
        
        reader.readAsArrayBuffer(file);
    }
}

// 初始化抽奖系统
document.addEventListener('DOMContentLoaded', () => {
    new LotterySystem();
});