// ==================== Global Variables ====================
let currentDate = new Date();
let selectedDate = null;
let currentEditingNoteId = null;
let currentEditingType = null; // 'general' or 'date'

// ==================== Local Storage Functions ====================
function saveToStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getFromStorage(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
}

// ==================== Search Functionality ====================
document.getElementById('searchBtn').addEventListener('click', performSearch);
document.getElementById('searchInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        performSearch();
    }
});

function performSearch() {
    const query = document.getElementById('searchInput').value.trim();
    if (query) {
        window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank');
    }
}

// ==================== Quick Access Functions ====================
function loadQuickAccessLinks() {
    const links = getFromStorage('quickAccessLinks') || [
        { id: Date.now(), title: 'یوتیوب', url: 'https://youtube.com', icon: '🎥' },
        { id: Date.now() + 1, title: 'گوگل', url: 'https://google.com', icon: '🔍' },
        { id: Date.now() + 2, title: 'جیمیل', url: 'https://gmail.com', icon: '📧' }
    ];
    saveToStorage('quickAccessLinks', links);
    renderQuickAccessLinks(links);
}

function renderQuickAccessLinks(links) {
    const container = document.getElementById('quickAccessLinks');
    container.innerHTML = '';
    
    links.forEach(link => {
        const linkCard = document.createElement('a');
        linkCard.href = link.url;
        linkCard.target = '_blank';
        linkCard.className = 'link-card';
        linkCard.innerHTML = `
            <div class="link-icon">${link.icon}</div>
            <div class="link-title">${link.title}</div>
            <button class="delete-link" onclick="deleteLink(event, ${link.id})">×</button>
        `;
        container.appendChild(linkCard);
    });
}

function deleteLink(event, id) {
    event.preventDefault();
    event.stopPropagation();
    
    if (confirm('آیا مطمئن هستید؟')) {
        let links = getFromStorage('quickAccessLinks') || [];
        links = links.filter(link => link.id !== id);
        saveToStorage('quickAccessLinks', links);
        renderQuickAccessLinks(links);
    }
}

// Modal for adding links
const linkModal = document.getElementById('linkModal');
const addLinkBtn = document.getElementById('addLinkBtn');
const closeModal = document.getElementsByClassName('close')[0];
const saveLinkBtn = document.getElementById('saveLinkBtn');

addLinkBtn.addEventListener('click', () => {
    linkModal.style.display = 'block';
});

closeModal.addEventListener('click', () => {
    linkModal.style.display = 'none';
    clearLinkForm();
});

saveLinkBtn.addEventListener('click', () => {
    const title = document.getElementById('linkTitle').value.trim();
    const url = document.getElementById('linkUrl').value.trim();
    const icon = document.getElementById('linkIcon').value.trim() || '🔗';
    
    if (title && url) {
        const links = getFromStorage('quickAccessLinks') || [];
        links.push({
            id: Date.now(),
            title,
            url,
            icon
        });
        saveToStorage('quickAccessLinks', links);
        renderQuickAccessLinks(links);
        linkModal.style.display = 'none';
        clearLinkForm();
    } else {
        alert('لطفاً عنوان و آدرس را وارد کنید');
    }
});

function clearLinkForm() {
    document.getElementById('linkTitle').value = '';
    document.getElementById('linkUrl').value = '';
    document.getElementById('linkIcon').value = '';
}


// ==================== Jalali Calendar Functions (اصلاح شده کامل) ====================
let isJalali = false;

// تبدیل میلادی به شمسی - الگوریتم صحیح
function gregorianToJalali(gy, gm, gd) {
    const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    let jy, jm, jd;
    
    if (gy > 1600) {
        jy = 979;
        gy -= 1600;
    } else {
        jy = 0;
        gy -= 621;
    }
    
    let gy2 = (gm > 2) ? (gy + 1) : gy;
    let days = (365 * gy) + (Math.floor((gy2 + 3) / 4)) - (Math.floor((gy2 + 99) / 100)) + 
               (Math.floor((gy2 + 399) / 400)) - 80 + gd + g_d_m[gm - 1];
    
    jy += 33 * Math.floor(days / 12053);
    days %= 12053;
    
    jy += 4 * Math.floor(days / 1461);
    days %= 1461;
    
    if (days > 365) {
        jy += Math.floor((days - 1) / 365);
        days = (days - 1) % 365;
    }
    
    if (days < 186) {
        jm = 1 + Math.floor(days / 31);
        jd = 1 + (days % 31);
    } else {
        jm = 7 + Math.floor((days - 186) / 30);
        jd = 1 + ((days - 186) % 30);
    }
    
    return [jy, jm, jd];
}

// تبدیل شمسی به میلادی - الگوریتم صحیح
function jalaliToGregorian(jy, jm, jd) {
    let gy, gm, gd;
    
    if (jy > 979) {
        gy = 1600;
        jy -= 979;
    } else {
        gy = 621;
    }
    
    let days = (365 * jy) + (Math.floor(jy / 33) * 8) + (Math.floor(((jy % 33) + 3) / 4)) + 78 + jd;
    
    if (jm < 7) {
        days += (jm - 1) * 31;
    } else {
        days += ((jm - 7) * 30) + 186;
    }
    
    gy += 400 * Math.floor(days / 146097);
    days %= 146097;
    
    let leap = true;
    if (days >= 36525) {
        days--;
        gy += 100 * Math.floor(days / 36524);
        days %= 36524;
        
        if (days >= 365) {
            days++;
            leap = false;
        }
    }
    
    gy += 4 * Math.floor(days / 1461);
    days %= 1461;
    
    if (days >= 366) {
        leap = false;
        days--;
        gy += Math.floor(days / 365);
        days %= 365;
    }
    
    const sal_a = [0, 31, ((leap || ((gy % 100 !== 0) && (gy % 4 === 0))) ? 29 : 28), 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    
    for (gm = 0; gm < 13 && days >= sal_a[gm]; gm++) {
        days -= sal_a[gm];
    }
    
    gd = days + 1;
    
    return [gy, gm, gd];
}

// تشخیص سال کبیسه شمسی
function isJalaliLeapYear(jy) {
    const breaks = [1, 5, 9, 13, 17, 22, 26, 30];
    let jp = breaks[0];
    
    let jump = 0;
    for (let i = 1; i < breaks.length; i++) {
        const jm = breaks[i];
        jump = jm - jp;
        if (jy < jm) {
            break;
        }
        jp = jm;
    }
    
    const n = jy - jp;
    
    if (jump - n < 6) {
        n = n - jump + ((jump + 4) / 33) * 33;
    }
    
    let leap = (((n + 1) % 33) - 1) % 4;
    
    if (leap === -1) {
        leap = 4;
    }
    
    return leap === 0;
}

// تعداد روزهای ماه شمسی
function getJalaliMonthDays(jy, jm) {
    if (jm <= 6) {
        return 31;
    } else if (jm < 12) {
        return 30;
    } else {
        return isJalaliLeapYear(jy) ? 30 : 29;
    }
}

function renderCalendar(date) {
    if (isJalali) {
        renderJalaliCalendar(date);
    } else {
        renderGregorianCalendar(date);
    }
}

function renderGregorianCalendar(date) {
    const year = date.getFullYear();
    const month = date.getMonth();
    
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    document.getElementById('currentMonth').textContent = `${monthNames[month]} ${year}`;
    
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    
    const calendarDays = document.getElementById('calendarDays');
    calendarDays.innerHTML = '';
    
    const dateNotes = getFromStorage('dateNotes') || {};
    
    const today = new Date();
    const todayYear = today.getFullYear();
    const todayMonth = today.getMonth();
    const todayDay = today.getDate();
    
    // Previous month days
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    
    for (let i = firstDay - 1; i >= 0; i--) {
        const day = daysInPrevMonth - i;
        const dateKey = `${prevYear}-${String(prevMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const hasNote = dateNotes[dateKey] && dateNotes[dateKey].length > 0;
        
        const dayDiv = createDayElement(day, 'other-month', hasNote);
        calendarDays.appendChild(dayDiv);
    }
    
    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
        const isToday = day === todayDay && month === todayMonth && year === todayYear;
        const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const hasNote = dateNotes[dateKey] && dateNotes[dateKey].length > 0;
        
        const dayDiv = createDayElement(day, isToday ? 'today' : '', hasNote);
        dayDiv.addEventListener('click', () => openDateNoteModal(year, month, day));
        calendarDays.appendChild(dayDiv);
    }
    
    // Next month days
    const nextMonth = month === 11 ? 0 : month + 1;
    const nextYear = month === 11 ? year + 1 : year;
    const totalCells = calendarDays.children.length;
    const remainingCells = 42 - totalCells;
    
    for (let day = 1; day <= remainingCells; day++) {
        const dateKey = `${nextYear}-${String(nextMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const hasNote = dateNotes[dateKey] && dateNotes[dateKey].length > 0;
        
        const dayDiv = createDayElement(day, 'other-month', hasNote);
        calendarDays.appendChild(dayDiv);
    }
}

function renderJalaliCalendar(date) {
    const gy = date.getFullYear();
    const gm = date.getMonth() + 1;
    const gd = date.getDate();
    
    const [jy, jm, jd] = gregorianToJalali(gy, gm, gd);
    
    const monthNames = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
        'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
    document.getElementById('currentMonth').textContent = `${monthNames[jm - 1]} ${jy}`;
    
    // محاسبه اولین روز ماه شمسی
    const firstDayGregorian = jalaliToGregorian(jy, jm, 1);
    const firstDayDate = new Date(firstDayGregorian[0], firstDayGregorian[1] - 1, firstDayGregorian[2]);
    let firstDay = firstDayDate.getDay();
    // تبدیل به فرمت شنبه=0
    firstDay = (firstDay + 1) % 7;
    
    const daysInMonth = getJalaliMonthDays(jy, jm);
    const daysInPrevMonth = jm === 1 ? getJalaliMonthDays(jy - 1, 12) : getJalaliMonthDays(jy, jm - 1);
    
    const calendarDays = document.getElementById('calendarDays');
    calendarDays.innerHTML = '';
    
    const dateNotes = getFromStorage('dateNotes') || {};
    
    // امروز شمسی
    const today = new Date();
    const [todayJy, todayJm, todayJd] = gregorianToJalali(today.getFullYear(), today.getMonth() + 1, today.getDate());
    
    // روزهای ماه قبل
    for (let i = firstDay - 1; i >= 0; i--) {
        const day = daysInPrevMonth - i;
        const dayDiv = createDayElement(day, 'other-month', false);
        calendarDays.appendChild(dayDiv);
    }
    
    // روزهای ماه جاری
    for (let day = 1; day <= daysInMonth; day++) {
        const isToday = day === todayJd && jm === todayJm && jy === todayJy;
        
        // تبدیل به میلادی برای چک کردن یادداشت
        const gregorian = jalaliToGregorian(jy, jm, day);
        const dateKey = `${gregorian[0]}-${String(gregorian[1]).padStart(2, '0')}-${String(gregorian[2]).padStart(2, '0')}`;
        const hasNote = dateNotes[dateKey] && dateNotes[dateKey].length > 0;
        
        const dayDiv = createDayElement(day, isToday ? 'today' : '', hasNote);
        dayDiv.addEventListener('click', () => {
            openDateNoteModal(gregorian[0], gregorian[1] - 1, gregorian[2]);
        });
        calendarDays.appendChild(dayDiv);
    }
    
    // روزهای ماه بعد
    const totalCells = calendarDays.children.length;
    const remainingCells = 42 - totalCells;
    
    for (let day = 1; day <= remainingCells; day++) {
        const dayDiv = createDayElement(day, 'other-month', false);
        calendarDays.appendChild(dayDiv);
    }
}

function createDayElement(day, className = '', hasNote = false) {
    const dayDiv = document.createElement('div');
    dayDiv.className = `calendar-day ${className} ${hasNote ? 'has-note' : ''}`;
    dayDiv.textContent = day;
    return dayDiv;
}

// Toggle Calendar Type
document.getElementById('toggleCalendar').addEventListener('click', function() {
    isJalali = !isJalali;
    this.textContent = isJalali ? '🌍 میلادی' : '🌙 شمسی';
    
    // Update weekday names
    const weekdayContainer = document.querySelector('.calendar-grid');
    const weekdays = weekdayContainer.querySelectorAll('.weekday');
    
    if (isJalali) {
        const jalaliDays = ['شنبه', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'جمعه'];
        weekdays.forEach((el, i) => {
            el.textContent = jalaliDays[i];
        });
    } else {
        const gregorianDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        weekdays.forEach((el, i) => {
            el.textContent = gregorianDays[i];
        });
    }
    
    renderCalendar(currentDate);
});

// Navigation - اصلاح شده
document.getElementById('prevMonth').addEventListener('click', () => {
    if (isJalali) {
        const gy = currentDate.getFullYear();
        const gm = currentDate.getMonth() + 1;
        const gd = currentDate.getDate();
        const [jy, jm, jd] = gregorianToJalali(gy, gm, gd);
        
        let newJm = jm - 1;
        let newJy = jy;
        if (newJm < 1) {
            newJm = 12;
            newJy--;
        }
        
        const newJd = Math.min(jd, getJalaliMonthDays(newJy, newJm));
        const [newGy, newGm, newGd] = jalaliToGregorian(newJy, newJm, newJd);
        currentDate = new Date(newGy, newGm - 1, newGd);
    } else {
        currentDate.setMonth(currentDate.getMonth() - 1);
    }
    renderCalendar(currentDate);
});

document.getElementById('nextMonth').addEventListener('click', () => {
    if (isJalali) {
        const gy = currentDate.getFullYear();
        const gm = currentDate.getMonth() + 1;
        const gd = currentDate.getDate();
        const [jy, jm, jd] = gregorianToJalali(gy, gm, gd);
        
        let newJm = jm + 1;
        let newJy = jy;
        if (newJm > 12) {
            newJm = 1;
            newJy++;
        }
        
        const newJd = Math.min(jd, getJalaliMonthDays(newJy, newJm));
        const [newGy, newGm, newGd] = jalaliToGregorian(newJy, newJm, newJd);
        currentDate = new Date(newGy, newGm - 1, newGd);
    } else {
        currentDate.setMonth(currentDate.getMonth() + 1);
    }
    renderCalendar(currentDate);
});

document.getElementById('todayBtn').addEventListener('click', () => {
    currentDate = new Date();
    renderCalendar(currentDate);
});
// ==================== General Notes Functions ====================
function loadGeneralNotes() {
    const notes = getFromStorage('generalNotes') || [];
    renderGeneralNotes(notes);
}

function renderGeneralNotes(notes) {
    const container = document.getElementById('notesList');
    container.innerHTML = '';
    
    if (notes.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999;">هیچ یادداشتی وجود ندارد</p>';
        return;
    }
    
    notes.forEach(note => {
        const noteCard = document.createElement('div');
        noteCard.className = 'note-card';
        noteCard.innerHTML = `
            <div class="note-header">
                <div class="note-title">${note.title}</div>
                <div class="note-actions">
                    <button class="btn-edit" onclick="editNote(${note.id}, 'general')">✏️ ویرایش</button>
                    <button class="btn-delete" onclick="deleteNote(${note.id}, 'general')">🗑️ حذف</button>
                </div>
            </div>
            <div class="note-content">${note.content}</div>
            <div class="note-date">${note.date}</div>
        `;
        container.appendChild(noteCard);
    });
}

document.getElementById('addNoteBtn').addEventListener('click', () => {
    const title = document.getElementById('noteTitle').value.trim();
    const content = document.getElementById('noteContent').value.trim();
    
    if (title && content) {
        const notes = getFromStorage('generalNotes') || [];
        notes.push({
            id: Date.now(),
            title,
            content,
            date: new Date().toLocaleString('fa-IR')
        });
        saveToStorage('generalNotes', notes);
        renderGeneralNotes(notes);
        document.getElementById('noteTitle').value = '';
        document.getElementById('noteContent').value = '';
    } else {
        alert('لطفاً عنوان و متن یادداشت را وارد کنید');
    }
});

function deleteNote(id, type) {
    if (!confirm('آیا مطمئن هستید؟')) return;
    
    if (type === 'general') {
        let notes = getFromStorage('generalNotes') || [];
        notes = notes.filter(note => note.id !== id);
        saveToStorage('generalNotes', notes);
        renderGeneralNotes(notes);
    } else if (type === 'date') {
        const dateKey = `${selectedDate.year}-${String(selectedDate.month + 1).padStart(2, '0')}-${String(selectedDate.day).padStart(2, '0')}`;
        let dateNotes = getFromStorage('dateNotes') || {};
        if (dateNotes[dateKey]) {
            dateNotes[dateKey] = dateNotes[dateKey].filter(note => note.id !== id);
            if (dateNotes[dateKey].length === 0) {
                delete dateNotes[dateKey];
            }
            saveToStorage('dateNotes', dateNotes);
            renderDateNotes(dateKey);
            renderCalendar(currentDate);
        }
    }
}

function editNote(id, type) {
    currentEditingNoteId = id;
    currentEditingType = type;
    
    let note;
    if (type === 'general') {
        const notes = getFromStorage('generalNotes') || [];
        note = notes.find(n => n.id === id);
    } else if (type === 'date') {
        const dateKey = `${selectedDate.year}-${String(selectedDate.month + 1).padStart(2, '0')}-${String(selectedDate.day).padStart(2, '0')}`;
        const dateNotes = getFromStorage('dateNotes') || {};
        if (dateNotes[dateKey]) {
            note = dateNotes[dateKey].find(n => n.id === id);
        }
    }
    
    if (note) {
        document.getElementById('editNoteTitle').value = note.title;
        document.getElementById('editNoteContent').value = note.content;
        document.getElementById('editNoteModal').style.display = 'block';
    }
}

// ==================== Date Notes Functions ====================
function openDateNoteModal(year, month, day) {
    selectedDate = { year, month, day };
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    
    document.getElementById('selectedDateTitle').textContent = 
        `یادداشت‌های ${day} ${monthNames[month]} ${year}`;
    
    renderDateNotes(dateKey);
    document.getElementById('dateNoteModal').style.display = 'block';
}

function renderDateNotes(dateKey) {
    const container = document.getElementById('dateNotesList');
    const dateNotes = getFromStorage('dateNotes') || {};
    const notes = dateNotes[dateKey] || [];
    
    container.innerHTML = '';
    
    if (notes.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999; margin-top: 20px;">هیچ یادداشتی برای این تاریخ وجود ندارد</p>';
        return;
    }
    
    notes.forEach(note => {
        const noteCard = document.createElement('div');
        noteCard.className = 'note-card';
        noteCard.innerHTML = `
            <div class="note-header">
                <div class="note-title">${note.title}</div>
                <div class="note-actions">
                    <button class="btn-edit" onclick="editNote(${note.id}, 'date')">✏️ ویرایش</button>
                    <button class="btn-delete" onclick="deleteNote(${note.id}, 'date')">🗑️ حذف</button>
                </div>
            </div>
            <div class="note-content">${note.content}</div>
            <div class="note-date">${note.date}</div>
        `;
        container.appendChild(noteCard);
    });
}

document.getElementById('addDateNoteBtn').addEventListener('click', () => {
    const title = document.getElementById('dateNoteTitle').value.trim();
    const content = document.getElementById('dateNoteContent').value.trim();
    
    if (title && content) {
        const dateKey = `${selectedDate.year}-${String(selectedDate.month + 1).padStart(2, '0')}-${String(selectedDate.day).padStart(2, '0')}`;
        const dateNotes = getFromStorage('dateNotes') || {};
        
        if (!dateNotes[dateKey]) {
            dateNotes[dateKey] = [];
        }
        
        dateNotes[dateKey].push({
            id: Date.now(),
            title,
            content,
            date: new Date().toLocaleString('fa-IR')
        });
        
        saveToStorage('dateNotes', dateNotes);
        renderDateNotes(dateKey);
        renderCalendar(currentDate);
        
        document.getElementById('dateNoteTitle').value = '';
        document.getElementById('dateNoteContent').value = '';
    } else {
        alert('لطفاً عنوان و متن یادداشت را وارد کنید');
    }
});

// ==================== Edit Note Modal ====================
const editNoteModal = document.getElementById('editNoteModal');
const closeEdit = document.getElementsByClassName('close-edit')[0];
const saveEditBtn = document.getElementById('saveEditBtn');

closeEdit.addEventListener('click', () => {
    editNoteModal.style.display = 'none';
    currentEditingNoteId = null;
    currentEditingType = null;
});

saveEditBtn.addEventListener('click', () => {
    const title = document.getElementById('editNoteTitle').value.trim();
    const content = document.getElementById('editNoteContent').value.trim();
    
    if (!title || !content) {
        alert('لطفاً عنوان و متن یادداشت را وارد کنید');
        return;
    }
    
    if (currentEditingType === 'general') {
        let notes = getFromStorage('generalNotes') || [];
        const index = notes.findIndex(note => note.id === currentEditingNoteId);
        if (index !== -1) {
            notes[index].title = title;
            notes[index].content = content;
            notes[index].date = new Date().toLocaleString('fa-IR') + ' (ویرایش شده)';
            saveToStorage('generalNotes', notes);
            renderGeneralNotes(notes);
        }
    } else if (currentEditingType === 'date') {
        const dateKey = `${selectedDate.year}-${String(selectedDate.month + 1).padStart(2, '0')}-${String(selectedDate.day).padStart(2, '0')}`;
        let dateNotes = getFromStorage('dateNotes') || {};
        if (dateNotes[dateKey]) {
            const index = dateNotes[dateKey].findIndex(note => note.id === currentEditingNoteId);
            if (index !== -1) {
                dateNotes[dateKey][index].title = title;
                dateNotes[dateKey][index].content = content;
                dateNotes[dateKey][index].date = new Date().toLocaleString('fa-IR') + ' (ویرایش شده)';
                saveToStorage('dateNotes', dateNotes);
                renderDateNotes(dateKey);
            }
        }
    }
    
    editNoteModal.style.display = 'none';
    currentEditingNoteId = null;
    currentEditingType = null;
});

// ==================== Date Note Modal Close ====================
const dateNoteModal = document.getElementById('dateNoteModal');
const closeDateModal = document.getElementsByClassName('close-date')[0];

closeDateModal.addEventListener('click', () => {
    dateNoteModal.style.display = 'none';
    document.getElementById('dateNoteTitle').value = '';
    document.getElementById('dateNoteContent').value = '';
});

// ==================== Close Modals on Outside Click ====================
window.addEventListener('click', (event) => {
    if (event.target === linkModal) {
        linkModal.style.display = 'none';
        clearLinkForm();
    }
    if (event.target === dateNoteModal) {
        dateNoteModal.style.display = 'none';
        document.getElementById('dateNoteTitle').value = '';
        document.getElementById('dateNoteContent').value = '';
    }
    if (event.target === editNoteModal) {
        editNoteModal.style.display = 'none';
        currentEditingNoteId = null;
        currentEditingType = null;
    }
});

// ==================== Initialize Application ====================
function initApp() {
    loadQuickAccessLinks();
    renderCalendar(currentDate);
    loadGeneralNotes();
}

// Start the application when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);
