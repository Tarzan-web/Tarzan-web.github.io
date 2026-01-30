// 学习计划管理系统JavaScript

// 全局变量
let plans = [];
let currentFilter = 'all';

// DOM元素
const planForm = document.getElementById('plan-form');
const plansContainer = document.getElementById('plans-container');
const filterButtons = document.querySelectorAll('.filter-buttons button');
const editModal = document.getElementById('edit-modal');
const editForm = document.getElementById('edit-form');
const closeModal = document.querySelector('.close');

// 初始化应用
function initApp() {
    // 从本地存储加载计划
    loadPlans();
    // 渲染计划列表
    renderPlans();
    // 绑定事件监听器
    bindEventListeners();
}

// 从本地存储加载计划
function loadPlans() {
    const storedPlans = localStorage.getItem('studyPlans');
    if (storedPlans) {
        plans = JSON.parse(storedPlans);
    }
}

// 保存计划到本地存储
function savePlans() {
    localStorage.setItem('studyPlans', JSON.stringify(plans));
}

// 绑定事件监听器
function bindEventListeners() {
    // 表单提交事件
    planForm.addEventListener('submit', handlePlanSubmit);
    
    // 编辑表单提交事件
    editForm.addEventListener('submit', handleEditSubmit);
    
    // 关闭模态框事件
    closeModal.addEventListener('click', closeEditModal);
    
    // 点击模态框外部关闭
    window.addEventListener('click', function(event) {
        if (event.target === editModal) {
            closeEditModal();
        }
    });
    
    // 筛选按钮点击事件
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // 更新活跃状态
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            // 设置筛选条件
            currentFilter = this.dataset.filter;
            // 重新渲染计划
            renderPlans();
        });
    });
}

// 处理计划提交
function handlePlanSubmit(e) {
    e.preventDefault();
    
    // 获取表单数据
    const title = document.getElementById('plan-title').value;
    const description = document.getElementById('plan-description').value;
    const date = document.getElementById('plan-date').value;
    const priority = document.getElementById('plan-priority').value;
    
    // 创建新计划
    const newPlan = {
        id: Date.now().toString(),
        title,
        description,
        date,
        priority,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    // 添加到计划列表
    plans.unshift(newPlan);
    
    // 保存到本地存储
    savePlans();
    
    // 重新渲染计划
    renderPlans();
    
    // 重置表单
    planForm.reset();
    
    // 显示成功提示
    showNotification('计划添加成功！', 'success');
}

// 处理编辑提交
function handleEditSubmit(e) {
    e.preventDefault();
    
    // 获取表单数据
    const id = document.getElementById('edit-id').value;
    const title = document.getElementById('edit-title').value;
    const description = document.getElementById('edit-description').value;
    const date = document.getElementById('edit-date').value;
    const priority = document.getElementById('edit-priority').value;
    const completed = document.getElementById('edit-completed').checked;
    
    // 找到并更新计划
    const planIndex = plans.findIndex(plan => plan.id === id);
    if (planIndex !== -1) {
        plans[planIndex] = {
            ...plans[planIndex],
            title,
            description,
            date,
            priority,
            completed
        };
        
        // 保存到本地存储
        savePlans();
        
        // 重新渲染计划
        renderPlans();
        
        // 关闭模态框
        closeEditModal();
        
        // 显示成功提示
        showNotification('计划更新成功！', 'success');
    }
}

// 渲染计划列表
function renderPlans() {
    // 筛选计划
    const filteredPlans = filterPlans();
    
    // 清空容器
    plansContainer.innerHTML = '';
    
    // 检查是否有计划
    if (filteredPlans.length === 0) {
        // 显示空状态
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `
            <img src="images/empty.svg" alt="暂无计划">
            <p>还没有${getFilterText()}学习计划，点击上方按钮添加吧！</p>
        `;
        plansContainer.appendChild(emptyState);
        return;
    }
    
    // 渲染计划卡片
    filteredPlans.forEach(plan => {
        const planCard = createPlanCard(plan);
        plansContainer.appendChild(planCard);
    });
}

// 筛选计划
function filterPlans() {
    switch (currentFilter) {
        case 'active':
            return plans.filter(plan => !plan.completed);
        case 'completed':
            return plans.filter(plan => plan.completed);
        default:
            return plans;
    }
}

// 获取筛选文本
function getFilterText() {
    switch (currentFilter) {
        case 'active':
            return '未完成的';
        case 'completed':
            return '已完成的';
        default:
            return '';
    }
}

// 创建计划卡片
function createPlanCard(plan) {
    const card = document.createElement('div');
    card.className = `plan-card ${plan.completed ? 'completed' : ''}`;
    card.innerHTML = `
        <h3 class="plan-title">${plan.title}</h3>
        ${plan.description ? `<p class="plan-description">${plan.description}</p>` : ''}
        <div class="plan-meta">
            <span class="plan-date">截止日期: ${formatDate(plan.date)}</span>
            <span class="plan-priority ${plan.priority}">${getPriorityText(plan.priority)}</span>
        </div>
        <div class="plan-actions">
            <button class="btn btn-success" onclick="toggleComplete('${plan.id}')">
                ${plan.completed ? '标记为未完成' : '标记为完成'}
            </button>
            <button class="btn btn-secondary" onclick="openEditModal('${plan.id}')">编辑</button>
            <button class="btn btn-danger" onclick="deletePlan('${plan.id}')">删除</button>
        </div>
    `;
    return card;
}

// 格式化日期
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
}

// 获取优先级文本
function getPriorityText(priority) {
    switch (priority) {
        case 'low':
            return '低优先级';
        case 'medium':
            return '中优先级';
        case 'high':
            return '高优先级';
        default:
            return '未知';
    }
}

// 切换计划完成状态
function toggleComplete(id) {
    const plan = plans.find(plan => plan.id === id);
    if (plan) {
        plan.completed = !plan.completed;
        savePlans();
        renderPlans();
        showNotification('计划状态已更新！', 'success');
    }
}

// 打开编辑模态框
function openEditModal(id) {
    const plan = plans.find(plan => plan.id === id);
    if (plan) {
        // 填充表单数据
        document.getElementById('edit-id').value = plan.id;
        document.getElementById('edit-title').value = plan.title;
        document.getElementById('edit-description').value = plan.description || '';
        document.getElementById('edit-date').value = plan.date;
        document.getElementById('edit-priority').value = plan.priority;
        document.getElementById('edit-completed').checked = plan.completed;
        
        // 显示模态框
        editModal.classList.add('show');
    }
}

// 关闭编辑模态框
function closeEditModal() {
    editModal.classList.remove('show');
}

// 删除计划
function deletePlan(id) {
    if (confirm('确定要删除这个学习计划吗？')) {
        plans = plans.filter(plan => plan.id !== id);
        savePlans();
        renderPlans();
        showNotification('计划删除成功！', 'success');
    }
}

// 显示通知
function showNotification(message, type = 'info') {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // 添加到页面
    document.body.appendChild(notification);
    
    // 添加样式
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 6px;
        color: white;
        font-weight: 600;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    `;
    
    // 根据类型设置背景色
    if (type === 'success') {
        notification.style.backgroundColor = '#2ecc71';
    } else if (type === 'error') {
        notification.style.backgroundColor = '#e74c3c';
    } else {
        notification.style.backgroundColor = '#3498db';
    }
    
    // 添加动画
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
    
    // 3秒后移除通知
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => {
            document.body.removeChild(notification);
            document.head.removeChild(style);
        }, 300);
    }, 3000);
}

// 初始化应用
initApp();