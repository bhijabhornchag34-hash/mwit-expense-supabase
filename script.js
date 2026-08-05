// 1. ตั้งค่าเชื่อมต่อ Supabase
const SUPABASE_URL = 'https://muvvpogycgeylgfezyer.supabase.co';
const SUPABASE_KEY = 'sb_publishable_48Uzuk2J7ot3rEYE4SqrHg_a_JVKqCe';

// ป้องกัน SyntaxError กรณีเรียกใช้ตัวแปร supabase
const supabaseClient = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

// 2. อ้างอิง DOM Elements จาก HTML
const expenseForm = document.getElementById('expense-form');
const expenseName = document.getElementById('expense-name');
const expenseCost = document.getElementById('expense-cost');
const expenseList = document.getElementById('expense-list');
const totalAmountElement = document.getElementById('total-amount');
const progressBar = document.getElementById('progress-bar');
const warningMessage = document.getElementById('warning-message');
const clearBtn = document.getElementById('clear-btn');

// 3. ฟังก์ชันดึงข้อมูลจาก Supabase และคำนวณอัปเดตหน้าจอ
async function updateUI() {
    if (!supabaseClient) return;

    // ดึงข้อมูลทั้งหมดจากตาราง mwit_expense_supabase
    const { data: expenses, error } = await supabaseClient
        .from('mwit_expense_supabase')
        .select('*');

    if (error) {
        console.error('Error fetching data:', error);
        return;
    }

    // คำนวณยอดรวมรายจ่าย
    const total = expenses.reduce((sum, item) => sum + (item.expense || 0), 0);
    totalAmountElement.innerText = total;

    // คำนวณเปอร์เซ็นต์หลอดเงิน (เป้าหมาย 200 บาท)
    const target = 200;
    const percentage = Math.min((total / target) * 100, 100);
    progressBar.style.width = `${percentage}%`;

    // ตรวจสอบเงื่อนไขแจ้งเตือนและเปลี่ยนสีหลอด
    if (total > 200) {
        progressBar.style.backgroundColor = '#e07a5f'; // สีแดง
        warningMessage.innerText = '❌ ใช้เงินเกินกำหนด!';
        warningMessage.style.color = '#e07a5f';
    } else if (total >= 150) {
        progressBar.style.backgroundColor = '#f4a261'; // สีส้ม
        warningMessage.innerText = '⚠️ ประหยัดด่วน ใกล้เต็มกำหนด!';
        warningMessage.style.color = '#f4a261';
    } else {
        progressBar.style.backgroundColor = '#81b29a'; // สีเขียว
        warningMessage.innerText = '🟢 สถานะปลอดภัย';
        warningMessage.style.color = '#81b29a';
    }

    // แสดงรายการประวัติรายจ่าย
    expenseList.innerHTML = '';
    expenses.forEach(item => {
        if (item.expense > 0) {
            const li = document.createElement('li');
            li.innerHTML = `<span>- ${item.item}</span> <strong>${item.expense} THB</strong>`;
            expenseList.appendChild(li);
        }
    });
}

// 4. ฟังก์ชันบันทึกข้อมูลใหม่ลง Supabase
async function saveData(e) {
    if (e) e.preventDefault();
    if (!supabaseClient) return;

    const newRecord = {
        item: expenseName.value.trim(),
        expense: Number(expenseCost.value),
        income: 0
    };

    if (newRecord.item && newRecord.expense > 0) {
        const { error } = await supabaseClient
            .from('mwit_expense_supabase')
            .insert([newRecord]);

        if (error) {
            console.error('Error saving data:', error.message);
            alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
        } else {
            alert('บันทึกข้อมูลสำเร็จ');
            expenseName.value = '';
            expenseCost.value = '';
            updateUI(); // โหลดข้อมูลใหม่เพื่ออัปเดต UI
        }
    }
}

// ผูก Event Listener
if (expenseForm) {
    expenseForm.addEventListener('submit', saveData);
}

// 5. ลบข้อมูลทั้งหมดในตาราง Supabase
if (clearBtn) {
    clearBtn.addEventListener('click', async () => {
        if (!supabaseClient) return;

        if (confirm('ต้องการล้างข้อมูลรายจ่ายทั้งหมดใช่ไหม?')) {
            const { error } = await supabaseClient
                .from('mwit_expense_supabase')
                .delete()
                .neq('id', 0);

            if (!error) {
                updateUI();
            } else {
                console.error('Error clearing data:', error);
            }
        }
    });
}

// เรียกทำงานทันทีเมื่อเปิดหน้าเว็บ
updateUI();
