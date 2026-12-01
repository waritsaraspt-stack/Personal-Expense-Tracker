<?php
declare(strict_types=1);

// Fetch categories and accounts for modal
$modalCategories = $pdo->query("SELECT category_id, category_name, transaction_type FROM categories ORDER BY transaction_type, category_name")->fetchAll();
$modalAccounts = $pdo->query("SELECT account_id, account_name, account_type, color, icon FROM accounts ORDER BY account_id ASC")->fetchAll();
$activeAccId = get_active_account_id($pdo);
?>

<!-- Account Switcher Drawer (Slide-out from Right/Left) -->
<div class="account-drawer-backdrop" id="accountDrawerBackdrop"></div>
<aside class="account-drawer" id="accountDrawer" aria-label="สลับกระเป๋าเงิน">
    <div class="drawer-header">
        <div class="d-flex align-items-center gap-2">
            <div class="drawer-icon-box">
                <i class="bi bi-wallet-fill text-primary"></i>
            </div>
            <div>
                <h5 class="drawer-title mb-0">กระเป๋าเงิน & บัญชี</h5>
                <p class="drawer-subtitle mb-0">เลือกบัญชีที่ต้องการดูข้อมูล</p>
            </div>
        </div>
        <button type="button" class="btn-drawer-close" id="accountDrawerClose" aria-label="ปิด Drawer">
            <i class="bi bi-x-lg"></i>
        </button>
    </div>

    <div class="drawer-body">
        <div class="drawer-section-label">ภาพรวมบัญชี</div>
        
        <!-- All Accounts Option -->
        <a href="?switch_account=0" class="drawer-account-item <?= $activeAccId === null ? 'active' : '' ?>">
            <div class="acc-icon-bubble" style="background: linear-gradient(135deg, #4f46e5, #06b6d4); color: #fff;">
                <i class="bi bi-grid-fill"></i>
            </div>
            <div class="acc-info">
                <div class="acc-name">รวมทุกกระเป๋าเงิน (All Accounts)</div>
                <div class="acc-meta">ดูข้อมูลธุรกรรมทั้งหมดรวมกัน</div>
            </div>
            <?php if ($activeAccId === null): ?>
                <div class="acc-active-badge"><i class="bi bi-check2"></i> ใช้งานอยู่</div>
            <?php endif; ?>
        </a>

        <div class="drawer-section-label mt-3">กระเป๋าเงินส่วนตัว</div>
        
        <?php foreach ($allAccounts as $acc): 
            $isCur = ($activeAccId === (int)$acc['account_id']);
            $accBal = (float)$acc['current_balance'];
        ?>
            <a href="?switch_account=<?= (int)$acc['account_id'] ?>" class="drawer-account-item <?= $isCur ? 'active' : '' ?>">
                <div class="acc-icon-bubble" style="background-color: <?= e($acc['color']) ?>20; color: <?= e($acc['color']) ?>;">
                    <i class="bi <?= e($acc['icon'] ?: 'bi-wallet2') ?>"></i>
                </div>
                <div class="acc-info">
                    <div class="acc-name"><?= e($acc['account_name']) ?></div>
                    <div class="acc-balance <?= $accBal >= 0 ? 'text-success' : 'text-danger' ?>">
                        ฿<?= money($accBal) ?>
                    </div>
                </div>
                <?php if ($isCur): ?>
                    <div class="acc-active-badge"><i class="bi bi-check2"></i></div>
                <?php endif; ?>
            </a>
        <?php endforeach; ?>
    </div>

    <div class="drawer-footer">
        <button type="button" class="btn btn-create-account w-100" id="btnOpenCreateAccountModal">
            <i class="bi bi-plus-circle-fill me-2"></i> เพิ่มกระเป๋าเงินใหม่
        </button>
    </div>
</aside>

<!-- Modal: บันทึกรายการใหม่แบบ Step-by-Step (Single-Page Transaction Modal) -->
<div class="custom-modal-backdrop" id="transactionModal" role="dialog" aria-modal="true" aria-hidden="true">
    <div class="custom-modal-card transaction-modal-card">
        <div class="modal-top-bar">
            <div class="d-flex align-items-center gap-2">
                <div class="modal-badge-icon">
                    <i class="bi bi-receipt"></i>
                </div>
                <div>
                    <h4 class="modal-head-title mb-0">บันทึกรายการด่วน</h4>
                    <p class="modal-head-subtitle mb-0">เลือกประเภทและกรอกข้อมูลรายรับ-รายจ่าย</p>
                </div>
            </div>
            <button type="button" class="btn-modal-close" id="btnTxModalClose" aria-label="ปิด Modal">
                <i class="bi bi-x-lg"></i>
            </button>
        </div>

        <form action="create.php" method="POST" id="quickTxForm" class="modal-form-content">
            <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
            <input type="hidden" name="return_url" value="<?= e($_SERVER['REQUEST_URI'] ?? 'index.php') ?>">

            <!-- Step 1: Type Selection (Large Interactive Buttons) -->
            <div class="form-group mb-3">
                <label class="form-label-step fw-bold mb-2">
                    <span class="step-num">1</span> เลือกประเภทรายการ <span class="text-danger">*</span>
                </label>
                <div class="type-toggle-grid">
                    <label class="type-card type-expense-card" id="typeExpenseLabel">
                        <input type="radio" name="transaction_type" value="Expense" checked class="type-radio" id="radioExpense">
                        <div class="type-card-inner">
                            <div class="type-icon"><i class="bi bi-arrow-up-right-circle-fill"></i></div>
                            <div class="type-text">
                                <span class="type-main-title">🔴 รายจ่าย (Expense)</span>
                                <span class="type-sub-desc">ค่าอาหาร, เดินทาง, ช้อปปิ้ง</span>
                            </div>
                        </div>
                    </label>

                    <label class="type-card type-income-card" id="typeIncomeLabel">
                        <input type="radio" name="transaction_type" value="Income" class="type-radio" id="radioIncome">
                        <div class="type-card-inner">
                            <div class="type-icon"><i class="bi bi-arrow-down-left-circle-fill"></i></div>
                            <div class="type-text">
                                <span class="type-main-title">🟢 รายรับ (Income)</span>
                                <span class="type-sub-desc">เงินเดือน, ฟรีแลนซ์, โบนัส</span>
                            </div>
                        </div>
                    </label>
                </div>
            </div>

            <!-- Step 2: Account & Category -->
            <div class="form-group mb-3">
                <label class="form-label-step fw-bold mb-2">
                    <span class="step-num">2</span> กระเป๋าเงินและหมวดหมู่ <span class="text-danger">*</span>
                </label>
                <div class="row g-2">
                    <div class="col-12 col-md-6">
                        <label class="sub-label">กระเป๋าเงิน</label>
                        <select name="account_id" id="modalAccountId" class="form-select custom-select-styled" required>
                            <?php foreach ($modalAccounts as $acc): ?>
                                <option value="<?= (int)$acc['account_id'] ?>" <?= ($activeAccId === (int)$acc['account_id']) ? 'selected' : '' ?>>
                                    💼 <?= e($acc['account_name']) ?> (<?= e($acc['account_type']) ?>)
                                </option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                    <div class="col-12 col-md-6">
                        <label class="sub-label">หมวดหมู่</label>
                        <select name="category_id" id="modalCategoryId" class="form-select custom-select-styled" required>
                            <option value="">-- เลือกหมวดหมู่ --</option>
                            <?php foreach ($modalCategories as $cat): ?>
                                <option value="<?= (int)$cat['category_id'] ?>" data-type="<?= e($cat['transaction_type']) ?>">
                                    <?= e($cat['category_name']) ?> (<?= $cat['transaction_type'] === 'Income' ? 'รายรับ' : 'รายจ่าย' ?>)
                                </option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                </div>
            </div>

            <!-- Step 3: Amount, Date & Payment Method -->
            <div class="form-group mb-3">
                <label class="form-label-step fw-bold mb-2">
                    <span class="step-num">3</span> รายละเอียดจำนวนเงิน <span class="text-danger">*</span>
                </label>
                <div class="row g-2">
                    <div class="col-12 col-md-6">
                        <label class="sub-label">จำนวนเงิน (บาท)</label>
                        <div class="input-group">
                            <span class="input-group-text bg-white">฿</span>
                            <input type="number" step="0.01" min="0.01" name="amount" id="modalAmountInput" class="form-control form-control-lg fw-bold" placeholder="0.00" required>
                        </div>
                    </div>
                    <div class="col-12 col-md-6">
                        <label class="sub-label">วันที่ทำรายการ</label>
                        <input type="date" name="transaction_date" class="form-control form-control-lg" value="<?= date('Y-m-d') ?>" required>
                    </div>
                </div>
            </div>

            <!-- Description & Payment Method -->
            <div class="form-group mb-3">
                <div class="row g-2">
                    <div class="col-12 col-md-7">
                        <label class="sub-label">รายละเอียดรายการ <span class="text-danger">*</span></label>
                        <input type="text" name="description" class="form-control" placeholder="เช่น ซื้อกาแฟสด, เติมน้ำมัน, เงินเดือนออก" required>
                    </div>
                    <div class="col-12 col-md-5">
                        <label class="sub-label">วิธีชำระเงิน</label>
                        <select name="payment_method" class="form-select">
                            <option value="Cash">💵 เงินสด (Cash)</option>
                            <option value="Bank Transfer">🏦 โอนเงินผ่านธนาคาร (Bank Transfer)</option>
                            <option value="Credit Card">💳 บัตรเครดิต (Credit Card)</option>
                            <option value="E-Wallet">📱 กระเป๋าเงินอิเล็กทรอนิกส์ (E-Wallet)</option>
                        </select>
                    </div>
                </div>
            </div>

            <div class="form-group mb-4">
                <label class="sub-label">บันทึกเพิ่มเติม (Note - ไม่บังคับ)</label>
                <input type="text" name="note" class="form-control" placeholder="บันทึกช่วยจำ...">
            </div>

            <!-- Actions -->
            <div class="modal-form-actions">
                <button type="button" class="btn btn-secondary-light px-4" id="btnTxModalCancel">ยกเลิก</button>
                <button type="submit" class="btn btn-primary-gradient px-4 py-2 fw-bold">
                    <i class="bi bi-check-circle-fill me-1"></i> บันทึกรายการ
                </button>
            </div>
        </form>
    </div>
</div>

<!-- Modal: เพิ่มกระเป๋าเงินใหม่ (Create Account Modal) -->
<div class="custom-modal-backdrop" id="createAccountModal" role="dialog" aria-modal="true" aria-hidden="true">
    <div class="custom-modal-card">
        <div class="modal-top-bar">
            <div class="d-flex align-items-center gap-2">
                <div class="modal-badge-icon" style="background: var(--primary-soft); color: var(--primary);">
                    <i class="bi bi-wallet2"></i>
                </div>
                <div>
                    <h4 class="modal-head-title mb-0">เพิ่มกระเป๋าเงินใหม่</h4>
                    <p class="modal-head-subtitle mb-0">สร้างบัญชีสำหรับแยกหมวดเงินและติดตาม</p>
                </div>
            </div>
            <button type="button" class="btn-modal-close" id="btnAccModalClose" aria-label="ปิด Modal">
                <i class="bi bi-x-lg"></i>
            </button>
        </div>

        <form action="accounts_create.php" method="POST" class="modal-form-content">
            <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
            <input type="hidden" name="return_url" value="<?= e($_SERVER['REQUEST_URI'] ?? 'index.php') ?>">

            <div class="form-group mb-3">
                <label class="form-label fw-bold">ชื่อกระเป๋าเงิน / บัญชี <span class="text-danger">*</span></label>
                <input type="text" name="account_name" class="form-control" placeholder="เช่น เงินออมท่องเที่ยว, กระเป๋าบัตรเครดิต, เงินลงทุน" required>
            </div>

            <div class="form-group mb-3">
                <label class="form-label fw-bold">ประเภทบัญชี</label>
                <select name="account_type" class="form-select">
                    <option value="Cash">💵 เงินสด (Cash)</option>
                    <option value="Bank">🏦 บัญชีธนาคาร (Bank Account)</option>
                    <option value="E-Wallet">📱 อีวอลเล็ต (E-Wallet: TrueMoney, ShopeePay)</option>
                    <option value="Savings">🐷 บัญชีเงินเก็บ/ออม (Savings)</option>
                    <option value="Credit Card">💳 บัตรเครดิต (Credit Card)</option>
                </select>
            </div>

            <div class="form-group mb-4">
                <label class="form-label fw-bold">เลือกสีและไอคอนประจำกระเป๋า</label>
                <div class="d-flex align-items-center gap-3">
                    <div>
                        <label class="sub-label mb-1">สีประจำกระเป๋า</label>
                        <input type="color" name="color" value="#6366f1" class="form-control form-control-color" title="เลือกสี">
                    </div>
                    <div class="flex-grow-1">
                        <label class="sub-label mb-1">ไอคอน</label>
                        <select name="icon" class="form-select">
                            <option value="bi-wallet2">💼 กระเป๋าเงิน (Wallet)</option>
                            <option value="bi-bank">🏦 ธนาคาร (Bank)</option>
                            <option value="bi-piggy-bank-fill">🐷 กระปุกออมสิน (Piggy Bank)</option>
                            <option value="bi-credit-card-2-front-fill">💳 บัตรเครดิต (Card)</option>
                            <option value="bi-briefcase-fill">💼 งานเสริม/ธุรกิจ (Business)</option>
                            <option value="bi-stars">✨ อื่นๆ (Star)</option>
                        </select>
                    </div>
                </div>
            </div>

            <div class="modal-form-actions">
                <button type="button" class="btn btn-secondary-light px-4" id="btnAccModalCancel">ยกเลิก</button>
                <button type="submit" class="btn btn-primary-gradient px-4 py-2 fw-bold">
                    <i class="bi bi-plus-lg me-1"></i> สร้างกระเป๋าเงิน
                </button>
            </div>
        </form>
    </div>
</div>
