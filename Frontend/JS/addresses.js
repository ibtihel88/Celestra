let addresses = [];

document.addEventListener('DOMContentLoaded', async () => {
    if (!Auth.isLoggedIn()) {
        showToast('Please log in to manage addresses', 'info');
        setTimeout(() => { window.location.href = 'login.html'; }, 1000);
        return;
    }

    const addForm = document.getElementById('address-form-container');
    const addBtn = document.getElementById('show-address-form');
    const hideBtn = document.getElementById('hide-address-form');

    addBtn.onclick = () => {
        addForm.style.display = 'block';
        addBtn.style.display = 'none';
    };

    hideBtn.onclick = () => {
        addForm.style.display = 'none';
        addBtn.style.display = 'flex';
    };

    addForm.onsubmit = createAddress;
    await loadAddresses();
});

async function loadAddresses() {
    try {
        const data = await AddressAPI.list();
        addresses = Array.isArray(data) ? data : [];
        renderAddresses();
    } catch (err) {
        showToast(err.message || 'Failed to load addresses', 'error');
    }
}

function renderAddresses() {
    const listContainer = document.getElementById('address-list-container');
    listContainer.innerHTML = '';

    addresses.forEach((addr) => {
        const item = document.createElement('div');
        item.className = 'address-item-container';
        item.innerHTML = `
            <div class="address-card">
                <div class="address-info">
                    <h3 class="user-name-display">${addr.label || 'Address'}</h3>
                    <p class="address-details-text">${addr.street}, ${addr.city}</p>
                    <small class="phone-display">${addr.zip} - ${addr.country}</small>
                </div>
                <div class="arrow-circle modify-trigger" onclick="toggleEdit('${addr.id}')">
                    <img src="Icons/arrow-right-s-line.svg" alt="Modify" class="arrow-icon">
                </div>
            </div>
            <form class="modify-form-box" id="modify-form-${addr.id}" style="display:none;" onsubmit="updateAddress(event, '${addr.id}')">
                <h3 class="form-title">Edit Address</h3>
                <div class="form-group">
                    <label>Label</label>
                    <input type="text" name="up_label" value="${addr.label || ''}" class="address-input" required>
                </div>
                <div class="form-group">
                    <label>City</label>
                    <input type="text" name="up_city" value="${addr.city || ''}" class="address-input" required>
                </div>
                <div class="form-group">
                    <label>Street</label>
                    <input type="text" name="up_street" value="${addr.street || ''}" class="address-input" required>
                </div>
                <div class="form-row" style="display: flex; gap: 10px;">
                    <div class="form-group" style="flex:1;">
                        <label>ZIP</label>
                        <input type="text" name="up_zip" value="${addr.zip || ''}" class="address-input" required>
                    </div>
                    <div class="form-group" style="flex:1;">
                        <label>Country</label>
                        <input type="text" name="up_country" value="${addr.country || ''}" class="address-input" required>
                    </div>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn-submit">Save</button>
                    <button type="button" class="btn-cancel" onclick="toggleEdit('${addr.id}')">Cancel</button>
                    <button type="button" class="btn-delete" onclick="deleteAddress('${addr.id}')">Delete</button>
                </div>
            </form>
        `;
        listContainer.appendChild(item);
    });
}

async function createAddress(e) {
    e.preventDefault();
    const payload = {
        label: document.getElementById('address-label').value.trim(),
        city: document.getElementById('city').value.trim(),
        street: document.getElementById('street').value.trim(),
        zip: document.getElementById('zip').value.trim(),
        country: document.getElementById('country').value.trim()
    };

    try {
        await AddressAPI.create(payload);
        e.target.reset();
        document.getElementById('address-form-container').style.display = 'none';
        document.getElementById('show-address-form').style.display = 'flex';
        showToast('Address added successfully');
        await loadAddresses();
    } catch (err) {
        showToast(err.message || 'Failed to add address', 'error');
    }
}

window.toggleEdit = (id) => {
    const form = document.getElementById(`modify-form-${id}`);
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
};

window.updateAddress = async (e, id) => {
    e.preventDefault();
    const payload = {
        label: e.target.querySelector('input[name="up_label"]').value.trim(),
        city: e.target.querySelector('input[name="up_city"]').value.trim(),
        street: e.target.querySelector('input[name="up_street"]').value.trim(),
        zip: e.target.querySelector('input[name="up_zip"]').value.trim(),
        country: e.target.querySelector('input[name="up_country"]').value.trim()
    };

    try {
        await AddressAPI.update(id, payload);
        showToast('Address updated');
        await loadAddresses();
    } catch (err) {
        showToast(err.message || 'Failed to update address', 'error');
    }
};

window.deleteAddress = async (id) => {
    if (!confirm('Are you sure you want to delete this address?')) return;
    try {
        await AddressAPI.remove(id);
        showToast('Address deleted');
        await loadAddresses();
    } catch (err) {
        showToast(err.message || 'Failed to delete address', 'error');
    }
};
