document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('orderForm');
    const foodNameInput = document.getElementById('foodName');
    const quantityInput = document.getElementById('quantity');
    const unitPriceInput = document.getElementById('unitPrice');
    const totalAmountSpan = document.getElementById('totalAmount');
    const phoneNumberInput = document.getElementById('phoneNumber');
    const deliveryAddressInput = document.getElementById('deliveryAddress');
    const successMessage = document.getElementById('successMessage');
    const paymentError = document.getElementById('paymentError');
    const paymentGroup = document.querySelector('.payment-method-group');

    // Hàm hiển thị lỗi cho input
    function displayError(inputElement, errorElementId, message) {
        if (inputElement) {
            inputElement.classList.toggle('error', !!message);
        }
        const errorElement = document.getElementById(errorElementId);
        if (errorElement) {
            errorElement.textContent = message;
        }
    }

    // Hàm kiểm tra chung cho các trường
    function validateInput(inputElement, errorElementId, validatorFn, errorMessage) {
        const isValid = validatorFn(inputElement.value.trim());
        displayError(inputElement, errorElementId, isValid ? '' : errorMessage);
        return isValid;
    }

    // --- 1. KIỂM TRA TÊN MÓN ĂN ---
    const validateFoodName = () => {
        const name = foodNameInput.value.trim();
        let message = '';

        if (name.length < 5 || name.length > 30) {
            message = 'Tên món ăn phải dài từ 5 đến 30 ký tự.';
        } 
        // Không chứa ký tự đặc biệt (chỉ cho phép chữ, số và khoảng trắng)
        else if (!/^[a-zA-Z0-9\sáàảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệđìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựýỳỷỹỵ]*$/.test(name)) {
            message = 'Tên món ăn không được chứa ký tự đặc biệt.';
        }
        
        displayError(foodNameInput, 'foodNameError', message);
        return !message;
    };

    // --- 2. TÍNH TOÁN TỔNG TIỀN & KIỂM TRA SỐ LƯỢNG ---
    const calculateTotal = () => {
        const quantity = parseInt(quantityInput.value);
        const unitPrice = parseFloat(unitPriceInput.value);
        let message = '';
        let total = 0;

        if (isNaN(quantity) || quantity <= 0) {
            message = 'Số lượng không được để trống và phải lớn hơn 0.';
            displayError(quantityInput, 'quantityError', message);
        } else {
            total = quantity * unitPrice;
            displayError(quantityInput, 'quantityError', '');
        }

        // Định dạng tiền tệ
        totalAmountSpan.textContent = total.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
        return total > 0;
    };

    // --- 3. KIỂM TRA SỐ ĐIỆN THOẠI ---
    const validatePhoneNumber = () => {
        const phone = phoneNumberInput.value.trim();
        const isValid = /^\d{10}$/.test(phone);
        displayError(phoneNumberInput, 'phoneError', isValid ? '' : 'Số điện thoại phải gồm đúng 10 chữ số.');
        return isValid;
    };

    // --- 4. KIỂM TRA ĐỊA CHỈ ---
    const validateAddress = () => {
        const address = deliveryAddressInput.value.trim();
        let message = '';

        if (address.length < 5 || address.length > 50) {
            message = 'Địa chỉ phải dài từ 5 đến 50 ký tự.';
        } 
        else if (!/^[a-zA-Z0-9\sáàảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệđìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựýỳỷỹỵ]*$/.test(address)) {
             message = 'Địa chỉ không được chứa ký tự đặc biệt.';
        }

        displayError(deliveryAddressInput, 'addressError', message);
        return !message;
    };
    
    // --- 5. KIỂM TRA PHƯƠNG THỨC THANH TOÁN ---
    const validatePaymentMethod = () => {
        const selectedPayment = document.querySelector('input[name="paymentMethod"]:checked');
        let isValid = !!selectedPayment;

        if (!isValid) {
            paymentError.textContent = 'Vui lòng chọn phương thức thanh toán để đặt món.';
            paymentGroup.classList.add('error-border'); // Thêm border đỏ cho cả group
        } else {
            paymentError.textContent = '';
            paymentGroup.classList.remove('error-border');
        }
        return isValid;
    };

    // --- Lắng nghe sự kiện ---
    foodNameInput.addEventListener('input', validateFoodName);
    quantityInput.addEventListener('input', calculateTotal);
    phoneNumberInput.addEventListener('input', validatePhoneNumber);
    deliveryAddressInput.addEventListener('input', validateAddress);
    
    // Lắng nghe sự kiện click/change trên các radio button thanh toán
    document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
        radio.addEventListener('change', validatePaymentMethod);
    });

    // Tính toán tổng tiền ban đầu
    calculateTotal();

    // --- XỬ LÝ SỰ KIỆN SUBMIT FORM ---
    form.addEventListener('submit', (e) => {
        e.preventDefault(); 

        // Chạy tất cả các validation khi submit
        const isFoodNameValid = validateFoodName();
        const isQuantityValid = calculateTotal(); 
        const isPhoneValid = validatePhoneNumber();
        const isAddressValid = validateAddress();
        const isPaymentValid = validatePaymentMethod(); // Kiểm tra thanh toán

        // Kiểm tra Size đã chọn chưa
        const isSizeSelected = document.getElementById('foodSize').value !== '';
        
        if (!isSizeSelected) {
            // Đánh dấu lỗi cho select nếu cần, mặc dù HTML required đã xử lý
        }

        // Kiểm tra tất cả điều kiện
        if (isFoodNameValid && isQuantityValid && isPhoneValid && isAddressValid && isPaymentValid && isSizeSelected) {
            
            const orderData = {
                tenMon: foodNameInput.value.trim(),
                soLuong: parseInt(quantityInput.value),
                size: document.getElementById('foodSize').value,
                phuongThucTT: document.querySelector('input[name="paymentMethod"]:checked').value,
                tongTien: totalAmountSpan.textContent,
                sdt: phoneNumberInput.value.trim(),
                diaChi: deliveryAddressInput.value.trim()
            };

            // Thông báo đặt hàng thành công
            console.log('Đơn hàng hợp lệ:', orderData);
            successMessage.textContent = `✅ Đặt hàng thành công! Tổng tiền: ${orderData.tongTien}, Thanh toán: ${orderData.phuongThucTT}.`;
            
            // Xóa lỗi nếu có
            paymentError.textContent = '';
            
            // Có thể thêm lệnh: form.reset(); để làm sạch form
            
        } else {
            // Trường hợp lỗi chung
            successMessage.textContent = '❌ Vui lòng kiểm tra lại tất cả các trường đã nhập và chọn Phương thức Thanh toán!';
        }
    });
});