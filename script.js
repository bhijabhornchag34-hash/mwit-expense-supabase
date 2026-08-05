// 1. ประกาศตัวแปรรับ client ของ Supabase (ใส่ URL และ Key ของคุณ)
const SUPABASE_URL = 'https://YOUR_PROJECT_ID.supabase.co';
const SUPABASE_KEY = 'YOUR_ANON_KEY';
const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// อ้างอิง DOM Elements จาก HTML (ใช้เหมือนเดิมได้เลย)
const expenseForm = document.getElementById('expense-form');
const expenseName = document.getElementById('expense-name');
const expenseCost = document.getElementById('expense-cost');
const expenseList = document.getElementById('expense-list');
const totalAmountElement = document.getElementById('total-amount');
const progressBar = document.getElementById('progress-bar');
const warningMessage = document.getElementById('warning-message');
const clearBtn = document.getElementById('clear-btn');

// 2. เปลี่ยนจาก LocalStorage เป็นดึงข้อมูลจาก Supabase
async function updateUI() {
    // ดึงข้อมูลทั้งหมดจากตาราง finance_logs
    const { data: expenses, error } = await supabase
        .from('finance_logs')
        .select('*');

    if (error) {
        console.error('Error fetching data:', error);
        return;
    }

    // คำนวณยอดรวม โดยเปลี่ยนจาก item.cost เป็น item.expense
    const total = expenses.reduce((sum, item) => sum + (item.expense || 0), 0);
    totalAmountElement.innerText = total;

    const target = 200;
    const percentage = Math.min((total / target) * 100, 100);
    progressBar.style.width = `${percentage}%`;

    // ตรวจสอบเงื่อนไขตามบรีฟ (เหมือนเดิม)
    if (total > 200) {
        progressBar.style.backgroundColor = '#e07a5f'; // สีแดงพิกเซล
        warningMessage.innerText = '❌ ใช้เงินเกินกำหนด!';
        warningMessage.style.color = '#e07a5f';
    } else if (total >= 150) {
        progressBar.style.backgroundColor = '#f4a261'; // สีส้มพิกเซล
        warningMessage.innerText = '⚠️ ประหยัดด่วน ใกล้เต็มกำหนด!';
        warningMessage.style.color = '#f4a261';
    } else {
        progressBar.style.backgroundColor = '#81b29a'; // สีเขียวพิกเซล
        warningMessage.innerText = '🟢 สถานะปลอดภัย';
        warningMessage.style.color = '#81b29a';
    }

    // แสดงรายการประวัติรายจ่าย โดยเปลี่ยนชื่อ Property ให้ตรงตาราง Supabase
    expenseList.innerHTML = '';
    expenses.forEach(item => {
        if (item.expense > 0) { // กรองเฉพาะรายการที่เป็นรายจ่าย
            const li = document.createElement('li');
            // เปลี่ยน item.name เป็น item.item และ item.cost เป็น item.expense
            li.innerHTML = `<span>- ${item.item}</span> <strong>${item.expense} THB</strong>`;
            expenseList.appendChild(li);
        }
    });
}
// เหตุการณ์เมื่อกดบันทึกรายจ่ายใหม่
expenseForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = expenseName.value;
    const cost = parseFloat(expenseCost.value);

    if (name && cost > 0) {
        const newItem = {
            id: Date.now(),
            name: name,
            cost: cost
        };
        expenses.push(newItem);
        
        // บันทึกลง LocalStorage
        localStorage.setItem('mwit_expenses', JSON.stringify(expenses));
        
        updateUI();
        
        // ล้างค่าในช่องกรอกข้อมูล
        expenseName.value = '';
        expenseCost.value = '';
    }
});

// เหตุการณ์เมื่อกดรีเซ็ตล้างข้อมูลรายวัน
clearBtn.addEventListener('click', () => {
    if (confirm('ต้องการล้างข้อมูลรายจ่ายของวันนี้ใช่ไหม?')) {
        expenses = [];
        localStorage.removeItem('mwit_expenses');
        updateUI();
    }
});

// เรียกใช้งานฟังก์ชันครั้งแรกตอนเปิดเว็บ
updateUI();
