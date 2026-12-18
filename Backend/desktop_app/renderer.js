const API_BASE = "http://localhost:8000";
let accessToken = "";

// ================= NAVIGATION =================
function showSection(sectionName) {
  // Hide all sections
  document.querySelectorAll(".dashboard-section").forEach((section) => {
    section.classList.remove("active");
  });

  // Handle specific section mappings
  let sectionId = sectionName + "Section";
  if (sectionName === 'overview') {
    sectionId = 'overviewSection';
    loadDashboard('admin');
  } else if (sectionName === 'categories') {
    loadCategories();
  } else if (sectionName === 'collections') {
    loadCollections();
  } else if (sectionName === 'users') {
    loadUsers('customers');
  } else if (sectionName === 'products') {
    loadCategoryOptions();
    loadCollections();
    loadProducts();
  } else if (sectionName === 'inventory') {
    loadInventoryItems();
  } else if (sectionName.startsWith('create_') || sectionName === 'campaign_analytics') {
    sectionId = 'marketingSection';
    const subType = sectionName.replace('create_', '');
    showMarketingSub(subType === 'campaign_analytics' ? 'analytics' : subType);
  } else if (sectionName === 'delivery_orders') {
    sectionId = 'ordersSection';
    loadOrders();
  } else if (sectionName === 'shipments') {
    loadShipments();
  }

  const section = document.getElementById(sectionId);
  if (section) {
    section.classList.add("active");
  }
}

function showMarketingSub(type) {
  document.querySelectorAll(".marketing-sub-panel").forEach(p => p.classList.add("hidden"));
  if (type === 'coupon') document.getElementById("marketingCouponPanel")?.classList.remove("hidden");
  if (type === 'promotion') document.getElementById("marketingPromotionPanel")?.classList.remove("hidden");
  if (type === 'analytics') {
    document.getElementById("marketingAnalyticsPanel")?.classList.remove("hidden");
    loadDashboard('marketing');
  }
}

// Keep showDashboard for backward compatibility or internal stats
function showDashboard(type) {
  showSection('overview');
}

// ================= AUTH =================
let currentUser = null;

async function login() {
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;
  const statusDiv = document.getElementById("loginStatus");

  statusDiv.innerText = "Logging in...";
  statusDiv.style.color = "#534C42";

  try {
    const response = await fetch(`${API_BASE}/api/users/login/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      accessToken = data.access;
      statusDiv.innerText = "Success! Fetching profile...";
      statusDiv.style.color = "green";

      // Fetch user profile for RBAC
      try {
        const userResp = await fetch(`${API_BASE}/api/users/me/`, {
          headers: { "Authorization": `Bearer ${accessToken}` }
        });
        if (userResp.ok) {
          currentUser = await userResp.json();
          applyRBAC(currentUser);
        }
      } catch (profileErr) {
        console.error("Failed to fetch user profile:", profileErr);
      }

      // Hide login overlay
      document.getElementById("loginOverlay").classList.add("hidden");

      // Show dashboard content
      document.getElementById("authGuardedContent").classList.remove("hidden");

      // Load initial section
      showSection('overview');
    } else {
      statusDiv.innerText = data.detail || "Login Failed: Check your credentials";
      statusDiv.style.color = "red";
    }
  } catch (err) {
    statusDiv.innerText = "Error connecting to server";
    statusDiv.style.color = "red";
  }
}

function logout() {
  accessToken = "";
  currentUser = null;
  document.getElementById("loginOverlay").classList.remove("hidden");
  document.getElementById("authGuardedContent").classList.add("hidden");
  document.getElementById("loginEmail").value = "";
  document.getElementById("loginPassword").value = "";
  document.getElementById("loginStatus").innerText = "";
}

function applyRBAC(user) {
  if (!user) return;
  // Principal Admin: Full Access
  // Sub-Admins: Restricted
  const groups = user.groups || [];
  const isSuper = user.is_superuser;

  const groupIds = ["groupAdmin", "groupStock", "groupMarketing", "groupDelivery"];

  // Hide all groups first
  groupIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  });

  if (isSuper) {
    groupIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.remove("hidden");
    });
  } else {
    // Check specific groups
    if (groups.includes("Stock Manager") || groups.includes("Inventory Manager")) {
      document.getElementById("groupStock")?.classList.remove("hidden");
    }
    if (groups.includes("Delivery Manager")) {
      document.getElementById("groupDelivery")?.classList.remove("hidden");
    }
    if (groups.includes("Marketing Manager")) {
      document.getElementById("groupMarketing")?.classList.remove("hidden");
    }
    // Note: groupAdmin is usually reserved for superusers, 
    // but we can add more logic here if specific staff roles need partial admin access.
  }
}

// ================= DASHBOARD DATA =================
async function loadDashboard(type) {
  if (!accessToken) return;

  const endpoints = {
    admin: "/api/admin/dashboard/",
    stock: "/api/inventory/dashboard/",
    marketing: "/api/marketing/dashboard/",
    delivery: "/api/delivery/dashboard/",
  };

  try {
    const response = await fetch(`${API_BASE}${endpoints[type]}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      console.error(`Failed to load ${type} dashboard: ${response.status}`);
      return;
    }

    const data = await response.json();

    if (type === "admin") {
      document.getElementById("adminUsers").textContent = data.total_users ?? "-";
      document.getElementById("adminProducts").textContent = data.total_products ?? "-";
      document.getElementById("adminOrders").textContent = data.total_orders ?? "-";
      document.getElementById("adminRevenue").textContent = data.total_revenue ? `${data.total_revenue} DZD` : "0 DZD";
    }

    if (type === "stock") {
      document.getElementById("stockProducts").textContent = data.total_products ?? "-";
      document.getElementById("stockTotal").textContent = data.total_stock ?? "-";
      document.getElementById("stockLow").textContent = data.low_stock_count ?? "-";
    }

    if (type === "marketing") {
      document.getElementById("promoTotal").textContent = data.total_promotions ?? "-";
      document.getElementById("promoActive").textContent = data.active_promotions ?? "-";
      document.getElementById("couponTotal").textContent = data.total_coupons ?? "-";
      document.getElementById("marketingOrders").textContent = data.total_orders ?? "-";
    }

    if (type === "delivery") {
      document.getElementById("shipTotal").textContent = data.total_shipments ?? "-";
      document.getElementById("shipPending").textContent = data.pending_shipments ?? "-";
      document.getElementById("shipTransit").textContent = data.in_transit_shipments ?? "-";
      document.getElementById("shipDelivered").textContent = data.delivered_shipments ?? "-";
    }
  } catch (error) {
    console.error(`Error loading ${type} dashboard:`, error);
  }
}

// ================= CATEGORY PANEL =================
function toggleCategoryPanel() {
  document.getElementById("categoryPanel").classList.toggle("hidden");
}

async function loadCategories() {
  if (!accessToken) return alert("Login first");

  try {
    const response = await fetch(`${API_BASE}/api/admin/categories/`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    const categories = await response.json();
    const tableBody = document.getElementById("categoryTableBody");

    tableBody.innerHTML = categories.map(cat => {
      // Escape single quotes for use in onclick
      const escapedName = (cat.name || "").replace(/'/g, "\\'");
      const escapedDesc = (cat.description || "").replace(/'/g, "\\'");
      const escapedImg = (cat.image_url || "").replace(/'/g, "\\'");

      return `
        <tr>
          <td><strong>${cat.name}</strong></td>
          <td>${cat.description || '<span style="color:#aaa; font-style: italic">No description</span>'}</td>
          <td>
            ${cat.image_url ? `<img src="${cat.image_url}" style="width:40px;height:40px;object-fit:cover;border-radius:4px;">` : '<span style="color:#aaa">No Image</span>'}
          </td>
          <td style="text-align: right; white-space: nowrap;">
            <button class="btn-update" onclick="openCategoryModal('update', '${cat.id}', '${escapedName}', '${escapedDesc}', '${escapedImg}')">Update</button>
            <button class="btn-delete" onclick="confirmDeleteCategory('${cat.id}')">Delete</button>
          </td>
        </tr>
      `;
    }).join("");
  } catch (error) {
    console.error("Error loading categories:", error);
  }
}

function openCategoryModal(type, id = '', name = '', description = '', imageUrl = '') {
  const modal = document.getElementById("categoryModal");
  if (!modal) {
    console.error("categoryModal not found in document");
    return;
  }
  const title = document.getElementById("modalTitle");
  const submitBtn = document.getElementById("modalSubmitBtn");

  if (document.getElementById("modalCategoryId")) document.getElementById("modalCategoryId").value = id;
  if (document.getElementById("modalCategoryName")) document.getElementById("modalCategoryName").value = name;
  if (document.getElementById("modalCategoryDescription")) document.getElementById("modalCategoryDescription").value = description;
  if (document.getElementById("modalCategoryImageUrl")) document.getElementById("modalCategoryImageUrl").value = imageUrl;

  // Reset preview
  const preview = document.getElementById("modalCatImgPreview");
  if (preview) {
    preview.src = imageUrl || "";
    preview.style.display = imageUrl ? "block" : "none";
  }
  const status = document.getElementById("modalCatImgStatus");
  if (status) status.textContent = "";

  // Reset file input
  const fileInput = document.getElementById("modalCategoryImageFile");
  if (fileInput) fileInput.value = "";

  if (type === 'add') {
    if (title) title.textContent = "Add New Category";
    if (submitBtn) submitBtn.textContent = "Add Category";
  } else {
    if (title) title.textContent = "Update Category";
    if (submitBtn) submitBtn.textContent = "Update Category";
  }

  modal.classList.remove("hidden");
}

function closeCategoryModal() {
  document.getElementById("categoryModal").classList.add("hidden");
}

async function submitCategory() {
  const id = document.getElementById("modalCategoryId").value;
  const name = document.getElementById("modalCategoryName").value.trim();
  const description = document.getElementById("modalCategoryDescription").value;
  const image_url = document.getElementById("modalCategoryImageUrl").value;

  // Validation
  if (!name) {
    alert("Category name is required.");
    return;
  }

  const isUpdate = !!id;
  const url = isUpdate ? `${API_BASE}/api/admin/categories/${id}/` : `${API_BASE}/api/admin/categories/`;
  const method = isUpdate ? "PUT" : "POST";

  try {
    const response = await fetch(url, {
      method: method,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, description, image_url }),
    });

    if (response.ok) {
      closeCategoryModal();
      loadCategories();
      // Also update dashboard counts
      loadDashboard("admin");
      // Update product category options if applicable
      if (typeof loadCategoryOptions === 'function') loadCategoryOptions();
    } else {
      const data = await response.json();
      alert("Error: " + (data.detail || "Something went wrong"));
    }
  } catch (error) {
    console.error("Error submitting category:", error);
    alert("An error occurred while saving the category.");
  }
}

async function confirmDeleteCategory(id) {
  if (confirm("Are you sure you want to delete this category?")) {
    try {
      const response = await fetch(`${API_BASE}/api/admin/categories/${id}/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        loadCategories();
        loadDashboard("admin");
        if (typeof loadCategoryOptions === 'function') loadCategoryOptions();
      } else {
        const data = await response.json();
        alert("Failed to delete: " + (data.detail || "Database restriction"));
      }
    } catch (error) {
      console.error("Error deleting category:", error);
    }
  }
}

// ================= USER MANAGEMENT =================
let currentUsersList = [];

async function loadUsers(filter = 'customers') {
  if (!accessToken) return alert("Login first");

  // Update tabs UI
  document.getElementById("tabCustomers").classList.toggle("active", filter === 'customers');
  document.getElementById("tabAdmins").classList.toggle("active", filter === 'admins');

  // Handle 'Add Admin' button visibility
  const addAdminBtn = document.getElementById("addAdminBtn");
  if (addAdminBtn) {
    addAdminBtn.classList.toggle("hidden", filter !== 'admins');
  }

  // Update Table Headers
  const headerRow = document.getElementById("userTableHeaderRow");
  if (headerRow) {
    if (filter === 'admins') {
      headerRow.innerHTML = `
        <th>Name</th>
        <th>Email</th>
        <th>Role</th>
        <th>Status</th>
        <th style="text-align: right;">Actions</th>
      `;
    } else {
      headerRow.innerHTML = `
        <th>Name</th>
        <th>Mobile</th>
        <th>Email</th>
        <th>Status</th>
        <th style="text-align: right;">Actions</th>
      `;
    }
  }

  const response = await fetch(`${API_BASE}/api/admin/users/`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  const users = await response.json();
  currentUsersList = users;
  const tableBody = document.getElementById("userTableBody");

  // Filter users based on tab
  const filteredUsers = users.filter(u => {
    if (filter === 'admins') return u.is_staff || u.is_superuser;
    return !u.is_staff && !u.is_superuser;
  });

  tableBody.innerHTML = filteredUsers.map(user => {
    const isActive = user.status === 'ACTIVE' || user.is_active;

    if (filter === 'admins') {
      const roles = (user.groups || []).join(", ") || (user.is_superuser ? "Superuser" : "Staff");
      return `
        <tr>
          <td><strong>${user.full_name || user.username || 'No Name'}</strong></td>
          <td>${user.email}</td>
          <td>${roles}</td>
          <td>
            <span style="color: ${isActive ? 'green' : 'red'}; font-weight: bold;">
              ${isActive ? 'Active' : 'Blocked'}
            </span>
          </td>
          <td style="text-align: right; white-space: nowrap;">
            <button class="btn-update" onclick="openUserModal('assign', '${user.id}', '${user.email}', '')">Assign Role</button>
            <button class="btn-update" onclick="openUserModal('status', '${user.id}', '${user.email}', '${user.status || (isActive ? 'ACTIVE' : 'BLOCKED')}')">Update Status</button>
            <button class="btn-update" onclick="openUserDetailsModal('${user.id}')" style="background:#9D8D7F;">Details</button>
          </td>
        </tr>
      `;
    }

    return `
    <tr>
      <td><strong>${user.full_name || user.username || 'No Name'}</strong></td>
      <td>${user.phone || '-'}</td>
      <td>${user.email}</td>
      <td>
        <span style="color: ${isActive ? 'green' : 'red'}; font-weight: bold;">
          ${isActive ? 'Active' : 'Blocked'}
        </span>
      </td>
      <td style="text-align: right; white-space: nowrap;">
        <button class="btn-update" onclick="openUserModal('status', '${user.id}', '${user.email}', '${user.status || (isActive ? 'ACTIVE' : 'BLOCKED')}')">Modify Status</button>
        <button class="btn-update" onclick="openUserDetailsModal('${user.id}')" style="background:#9D8D7F;">Details</button>
      </td>
    </tr>
  `}).join("");
}

function openAddAdminModal() {
  document.getElementById("addAdminModal").classList.remove("hidden");
}

function closeAddAdminModal() {
  document.getElementById("addAdminModal").classList.add("hidden");
  // Clear inputs
  document.getElementById("addAdminFullName").value = "";
  document.getElementById("addAdminUsername").value = "";
  document.getElementById("addAdminEmail").value = "";
  document.getElementById("addAdminPassword").value = "";
  document.getElementById("addAdminPhone").value = "";
}

async function submitAddAdmin() {
  if (!accessToken) return alert("Login first");

  const full_name = document.getElementById("addAdminFullName").value.trim();
  const username = document.getElementById("addAdminUsername").value.trim();
  const email = document.getElementById("addAdminEmail").value.trim();
  const password = document.getElementById("addAdminPassword").value;
  const phone = document.getElementById("addAdminPhone").value.trim();

  if (!username || !email || !password) {
    alert("Username, Email and Password are required.");
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/api/admin/users/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ full_name, username, email, password, phone }),
    });

    if (response.ok) {
      alert("Admin created successfully!");
      closeAddAdminModal();
      loadUsers('admins');
    } else {
      const data = await response.json();
      alert("Error: " + (data.detail || JSON.stringify(data)));
    }
  } catch (err) {
    console.error("Error creating admin:", err);
    alert("Connection error.");
  }
}

async function confirmDeleteUser(id) {
  if (confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
    const response = await fetch(`${API_BASE}/api/admin/users/${id}/`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (response.ok) {
      loadUsers(document.getElementById("tabAdmins").classList.contains("active") ? 'admins' : 'customers');
      loadDashboard('admin');
    } else {
      alert("Failed to delete user.");
    }
  }
}

function openUserModal(type, id, email, currentVal) {
  const modal = document.getElementById("userModal");
  document.getElementById("modalUserId").value = id;

  // Hide all sections first
  document.getElementById("modalStaffSection").classList.add("hidden");
  document.getElementById("modalStatusSection").classList.add("hidden");
  document.getElementById("modalRoleSection").classList.add("hidden");

  if (type === 'staff') {
    document.getElementById("userModalTitle").textContent = "Set Staff Status";
    document.getElementById("modalStaffSection").classList.remove("hidden");
    document.getElementById("modalUserEmailStaff").textContent = email;
    document.getElementById("modalStaffValue").value = currentVal.toString();
  } else if (type === 'status') {
    document.getElementById("userModalTitle").textContent = "Account Status";
    document.getElementById("modalStatusSection").classList.remove("hidden");
    document.getElementById("modalUserEmailStatus").textContent = email;
    document.getElementById("modalActiveValue").value = currentVal;
  } else if (type === 'assign' || type === 'remove') {
    document.getElementById("userModalTitle").textContent = type === 'assign' ? "Assign Role" : "Remove Role";
    document.getElementById("modalRoleSection").classList.remove("hidden");
    document.getElementById("modalUserEmailRole").textContent = email;
    document.getElementById("modalRoleActionType").textContent = type === 'assign' ? "Assign" : "Remove";
    document.getElementById("modalRoleBtn").textContent = type === 'assign' ? "Assign Role" : "Remove Role";
    document.getElementById("modalRoleBtn").setAttribute("data-action", type);
    // Change button color for remove
    document.getElementById("modalRoleBtn").style.background = type === 'assign' ? "#9D8D7F" : "#e74c3c";
  }

  modal.classList.remove("hidden");
}

function closeUserModal() {
  document.getElementById("userModal").classList.add("hidden");
}

async function handleRoleAction() {
  const btn = document.getElementById("modalRoleBtn");
  const action = btn.getAttribute("data-action");
  if (action === 'assign') {
    await assignGroup();
  } else {
    await removeGroup();
  }
}

async function setStaffStatus() {
  if (!accessToken) return alert("Login first");

  const id = document.getElementById("modalUserId").value;
  const is_staff = document.getElementById("modalStaffValue").value === "true";

  const response = await fetch(`${API_BASE}/api/admin/users/${id}/`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ is_staff }),
  });

  if (response.ok) {
    closeUserModal();
    loadUsers();
  } else {
    alert("Failed to update staff status");
  }
}

async function setUserActiveStatus() {
  if (!accessToken) return alert("Login first");

  const id = document.getElementById("modalUserId").value;
  const statusVal = document.getElementById("modalActiveValue").value;
  const is_active = statusVal === "ACTIVE";

  const response = await fetch(`${API_BASE}/api/admin/users/${id}/`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ is_active, status: statusVal }),
  });

  if (response.ok) {
    closeUserModal();
    loadUsers();
  } else {
    alert("Failed to update active status");
  }
}

async function assignGroup() {
  if (!accessToken) return alert("Login first");

  const id = document.getElementById("modalUserId").value;
  const group = document.getElementById("modalRoleValue").value;

  const response = await fetch(
    `${API_BASE}/api/admin/users/${id}/assign-group/`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ group }),
    },
  );

  if (response.ok) {
    closeUserModal();
    loadUsers();
  } else {
    alert("Failed to assign role");
  }
}

async function removeGroup() {
  if (!accessToken) return alert("Login first");

  const id = document.getElementById("modalUserId").value;
  const group = document.getElementById("modalRoleValue").value;

  const response = await fetch(
    `${API_BASE}/api/admin/users/${id}/remove-group/`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ group }),
    },
  );

  if (response.ok) {
    closeUserModal();
    loadUsers();
  } else {
    alert("Failed to remove role");
  }
}

function openUserDetailsModal(userId) {
  const user = currentUsersList.find(u => u.id === userId);
  if (!user) return;

  const modal = document.getElementById("userDetailsModal");
  const content = document.getElementById("userDetailsContent");

  const isActive = user.status === 'ACTIVE' || user.is_active;
  let addressesHtml = '<p style="color:#888;">No addresses saved.</p>';
  if (user.addresses && user.addresses.length > 0) {
    addressesHtml = user.addresses.map(addr => `
      <div style="background:#f9f5ee; border:1px solid #e8d9b0; padding:10px; border-radius:8px; margin-bottom:8px;">
        <strong>${addr.label ? addr.label : 'Address'}</strong><br>
        ${addr.street}, ${addr.city}, ${addr.zip || ''}, ${addr.country || ''}
      </div>
    `).join("");
  }

  content.innerHTML = `
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:20px;">
      <div><strong>ID:</strong> <span style="color:#555; font-size: 0.9em; word-break: break-all;">${user.id}</span></div>
      <div><strong>Name:</strong> <span style="color:#555;">${user.full_name || user.username || 'No Name'}</span></div>
      <div><strong>Mobile:</strong> <span style="color:#555;">${user.phone || '-'}</span></div>
      <div><strong>Email:</strong> <span style="color:#555;">${user.email}</span></div>
      <div><strong>Status:</strong> 
        <span style="color: ${isActive ? 'green' : 'red'}; font-weight: bold;">
          ${isActive ? 'Active' : 'Blocked'}
        </span>
      </div>
    </div>
    <h4 style="margin-bottom:10px; color:#534C42;">Addresses</h4>
    <div style="max-height: 200px; overflow-y: auto;">
      ${addressesHtml}
    </div>
  `;

  modal.classList.remove("hidden");
}

function closeUserDetailsModal() {
  document.getElementById("userDetailsModal").classList.add("hidden");
}
function toggleInventoryPanel() {
  document.getElementById("inventoryPanel").classList.toggle("hidden");
}

// (Disabled as we moved to a table/modal design)
function showInventoryForm(type) { }

async function loadInventoryItems() {
  if (!accessToken) return alert("Login first");

  const response = await fetch(`${API_BASE}/api/inventory/items/`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  });

  const items = await response.json();
  const tableBody = document.getElementById("inventoryTableBody");

  tableBody.innerHTML = items.map(item => `
    <tr>
      <td>
        <strong>${item.product_name}</strong><br>
        <small style="color:#888">PID: ${item.product_id}</small>
      </td>
      <td>${item.quantity_on_hand}</td>
      <td>${item.available_quantity}</td>
      <td>${item.min_threshold}</td>
      <td>${item.is_low_stock ? '<span style="color:red">⚠ LOW</span>' : '<span style="color:green">OK</span>'}</td>
      <td style="text-align: right; white-space: nowrap;">
        <button class="btn-update" onclick="openInventoryModal('action', '${item.id}', '${item.product_name.replace(/'/g, "\\'")}')">Stock Action</button>
      </td>
    </tr>
  `).join("");
}

function openInventoryModal(type, id = '', productName = '') {
  const modal = document.getElementById("inventoryModal");
  const title = document.getElementById("inventoryModalTitle");

  document.getElementById("modalInventoryId").value = id;
  document.getElementById("modalLinkSection").classList.add("hidden");
  document.getElementById("modalActionSection").classList.add("hidden");

  if (type === 'link') {
    title.textContent = "Link Product to Inventory";
    document.getElementById("modalLinkSection").classList.remove("hidden");
  } else {
    title.textContent = "Stock Action";
    document.getElementById("modalActionSection").classList.remove("hidden");
    document.getElementById("modalInventoryProductName").textContent = productName;
  }

  modal.classList.remove("hidden");
}

function closeInventoryModal() {
  document.getElementById("inventoryModal").classList.add("hidden");
}

async function linkProductToInventory() {
  if (!accessToken) return alert("Login first");

  const product_id = document.getElementById("modalInventoryProductId").value;
  const quantity_on_hand = Number(document.getElementById("modalInventoryQuantity").value);
  const min_threshold = Number(document.getElementById("modalInventoryThreshold").value);

  const response = await fetch(`${API_BASE}/api/inventory/link-product/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ product_id, quantity_on_hand, min_threshold }),
  });

  if (response.ok) {
    closeInventoryModal();
    loadInventoryItems();
    loadDashboard("stock");
  } else {
    alert("Failed to link product");
  }
}

async function performStockAction() {
  if (!accessToken) return alert("Login first");

  const inventoryId = document.getElementById("modalInventoryId").value;
  const action = document.getElementById("modalStockActionType").value;
  const quantity = Number(document.getElementById("modalStockActionQuantity").value);
  const reason = document.getElementById("modalStockActionReason").value;

  const response = await fetch(`${API_BASE}/api/inventory/items/${inventoryId}/action/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ action, quantity, reason }),
  });

  if (response.ok) {
    closeInventoryModal();
    loadInventoryItems();
    loadDashboard("stock");
  } else {
    alert("Failed to perform stock action");
  }
}

async function loadStockMovements() {
  if (!accessToken) return alert("Login first");

  const response = await fetch(`${API_BASE}/api/inventory/movements/`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  });

  const movements = await response.json();
  const header = document.getElementById("inventoryTableHeader") || { innerHTML: "" }; // We might need to add this ID
  const tableBody = document.getElementById("inventoryTableBody");

  // Temporarily hijack the inventory table for movements
  // In a real app, we might use a separate modal or table
  tableBody.innerHTML = movements.map(m => `
    <tr>
      <td><strong>${m.product}</strong></td>
      <td>${m.movement_type}</td>
      <td>${m.quantity}</td>
      <td>${m.reason || "-"}</td>
      <td>${new Date(m.created_at).toLocaleString()}</td>
      <td>-</td>
    </tr>
  `).join("");
}

async function loadInventoryReport() {
  if (!accessToken) return alert("Login first");

  const response = await fetch(`${API_BASE}/api/inventory/report/`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  });

  const data = await response.json();
  alert(`Inventory Report:\nTotal Stock: ${data.total_stock}\nLow Stock Items: ${data.low_stock_count}\nOut of Stock: ${data.out_of_stock_count}`);
}
function toggleMarketingPanel() {
  document.getElementById("marketingPanel").classList.toggle("hidden");
}

// (Disabled as we moved to a table/modal design)
function showMarketingSection(type) { }

async function marketingRequest(endpoint, method = "GET", body = null) {
  if (!accessToken) return alert("Login first");

  const options = {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  };

  if (body) options.body = JSON.stringify(body);

  const response = await fetch(`${API_BASE}${endpoint}`, options);
  return await response.json();
}

function showMarketingResult(type, data) {
  const header = document.getElementById("marketingTableHeader");
  const body = document.getElementById("marketingTableBody");

  if (!Array.isArray(data)) {
    header.innerHTML = "<tr><th>Response</th></tr>";
    body.innerHTML = `<tr><td><pre>${JSON.stringify(data, null, 2)}</pre></td></tr>`;
    return;
  }

  if (type === 'promotions') {
    header.innerHTML = "<tr><th>Name</th><th>Type</th><th>Value</th><th>ID</th></tr>";
    body.innerHTML = data.map(p => `<tr><td><strong>${p.name}</strong></td><td>${p.promo_type}</td><td>${p.value}</td><td><small>${p.id}</small></td></tr>`).join("");
  } else if (type === 'coupons') {
    header.innerHTML = "<tr><th>Code</th><th>Promo ID</th><th>Limit</th><th>ID</th></tr>";
    body.innerHTML = data.map(c => `<tr><td><strong>${c.code}</strong></td><td>${c.promotion}</td><td>${c.usage_limit}</td><td><small>${c.id}</small></td></tr>`).join("");
  } else if (type === 'banners') {
    header.innerHTML = "<tr><th>Title</th><th>Image</th><th>Link</th></tr>";
    body.innerHTML = data.map(b => `<tr><td><strong>${b.title}</strong></td><td><img src="${b.image_url}" style="height:30px"></td><td>${b.link_url}</td></tr>`).join("");
  } else if (type === 'notifications') {
    header.innerHTML = "<tr><th>Subject</th><th>Target</th><th>Message</th></tr>";
    body.innerHTML = data.map(n => `<tr><td><strong>${n.subject}</strong></td><td>${n.target}</td><td>${n.message}</td></tr>`).join("");
  } else {
    header.innerHTML = "<tr><th>Data</th></tr>";
    body.innerHTML = data.map(item => `<tr><td><pre>${JSON.stringify(item, null, 2)}</pre></td></tr>`).join("");
  }
}

function openMarketingModal(type) {
  const modal = document.getElementById("marketingModal");
  document.getElementById("modalPromotionSection").classList.add("hidden");
  document.getElementById("modalCouponSection").classList.add("hidden");

  if (type === 'promotion') {
    document.getElementById("marketingModalTitle").textContent = "Create Promotion";
    document.getElementById("modalPromotionSection").classList.remove("hidden");
  } else if (type === 'coupon') {
    document.getElementById("marketingModalTitle").textContent = "Create Coupon";
    document.getElementById("modalCouponSection").classList.remove("hidden");
  }

  modal.classList.remove("hidden");
}

function closeMarketingModal() {
  document.getElementById("marketingModal").classList.add("hidden");
}

async function loadPromotions() {
  const data = await marketingRequest("/api/marketing/promotions/");
  showMarketingResult('promotions', data);
}

async function updateRecommendationStrategy() {
  const data = await marketingRequest("/api/marketing/recommendation-strategy/", "PUT", {
    strategy_name: "Modern Strategy",
    description: "AI based recommendations",
    active: true,
  });
  alert("Strategy Updated");
}

async function createPromotion() {
  if (!accessToken) return alert("Login first");

  // Check both modal and inline IDs
  const name = document.getElementById("modalPromoName")?.value || document.getElementById("marketingPromoName")?.value;
  const description = document.getElementById("modalPromoDescription")?.value || document.getElementById("marketingPromoDesc")?.value;
  const promo_type = document.getElementById("modalPromoType")?.value || document.getElementById("marketingPromoType")?.value;
  const value = document.getElementById("modalPromoValue")?.value || document.getElementById("marketingPromoValue")?.value;

  if (!name) return alert("Promotion name is required");

  const body = { name, description, promo_type, value };
  const data = await marketingRequest("/api/marketing/promotions/", "POST", body);

  if (data && data.id) {
    alert("Promotion created successfully");
    closeMarketingModal();
    loadPromotions();
    loadDashboard("marketing");
  } else {
    alert("Error creating promotion: " + (data?.detail || JSON.stringify(data)));
  }
}

async function loadCoupons() {
  const data = await marketingRequest("/api/marketing/coupons/");
  showMarketingResult('coupons', data);
}

async function createCoupon() {
  if (!accessToken) return alert("Login first");

  // Check both modal and inline IDs
  const promotion = document.getElementById("modalCouponPromotionId")?.value || document.getElementById("marketingCouponPromoId")?.value;
  const code = document.getElementById("modalCouponCode")?.value || document.getElementById("marketingCouponCode")?.value;
  const usage_limit = document.getElementById("modalCouponLimit")?.value || document.getElementById("marketingCouponLimit")?.value;

  if (!promotion || !code) return alert("Promotion ID and Code are required");

  const body = { promotion, code, usage_limit: Number(usage_limit) };
  const data = await marketingRequest("/api/marketing/coupons/", "POST", body);

  if (data && data.id) {
    alert("Coupon created successfully");
    closeMarketingModal();
    loadCoupons();
    loadDashboard("marketing");
  } else {
    alert("Error creating coupon: " + (data?.detail || JSON.stringify(data)));
  }
}

async function loadFeaturedProducts() {
  const data = await marketingRequest("/api/marketing/featured-products/");
  showMarketingResult('featured', data);
}

async function loadBanners() {
  const data = await marketingRequest("/api/marketing/banners/");
  showMarketingResult('banners', data);
}

async function loadNotifications() {
  const data = await marketingRequest("/api/marketing/notifications/");
  showMarketingResult('notifications', data);
}
function toggleMarketingPanel() {
  const panel = document.getElementById("marketingPanel");
  panel.classList.toggle("hidden");
}

// ================= PRODUCT PANEL =================
function toggleProductPanel() {
  document.getElementById("productPanel").classList.toggle("hidden");
}

function showProductForm(type) {
  ["addProductForm", "updateProductForm", "deleteProductForm"].forEach((id) => {
    document.getElementById(id).classList.add("hidden");
  });

  if (type === "add")
    document.getElementById("addProductForm").classList.remove("hidden");
  if (type === "update")
    document.getElementById("updateProductForm").classList.remove("hidden");
  if (type === "delete")
    document.getElementById("deleteProductForm").classList.remove("hidden");
}

// ================= PRODUCT MANAGEMENT =================
async function loadProducts() {
  if (!accessToken) return alert("Login first");

  const response = await fetch(`${API_BASE}/api/admin/products/`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  const data = await response.json();
  console.log("Products Loaded:", data);
  const products = data.results || data;
  const tableBody = document.getElementById("productTableBody");

  if (!tableBody) return;

  if (!Array.isArray(products) || !products.length) {
    tableBody.innerHTML = '<tr><td colspan="12" style="text-align:center; padding:30px; color:#9D8D7F;">No products found.</td></tr>';
    return;
  }

  tableBody.innerHTML = products.map(prod => {
    const shortDesc = (prod.description || '').length > 40
      ? prod.description.substring(0, 40) + '\u2026'
      : (prod.description || '\u2014');
    // For multi-line dimensions: show only the first line + ellipsis if more exist
    const dimLines = (prod.dimensions || '').split('\n').map(l => l.trim()).filter(Boolean);
    const shortDims = dimLines.length > 1
      ? dimLines[0] + '\u2026'
      : (dimLines[0] || '\u2014');
    const primaryImg = prod.images?.[0]?.url || '';
    const catId = prod.category?.id || prod.category || '';
    const collId = prod.collection?.id || prod.collection || '';

    // Encode all text values so they are safe inside data-* attributes
    const enc = v => (v || '').toString()
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;');

    return `
      <tr>
        <td style="font-weight:bold">${prod.name}</td>
        <td>${prod.ar_model_url ? '<span title="3D Model Available">✅</span>' : '❌'}</td>
        <td>${prod.qr_code_url ? `<img src="${prod.qr_code_url}" style="width:40px;height:40px;">` : '—'}</td>
        <td><strong>${parseFloat(prod.base_price || 0).toLocaleString()} DZD</strong></td>
        <td>${primaryImg ? `<img src="${primaryImg}" class="table-img">` : '—'}</td>
        <td>${prod.category_name || '—'}</td>
        <td>${prod.collection_name || '—'}</td>
        <td style="color:${prod.stock_quantity > 0 ? 'inherit' : 'red'}">${prod.stock_quantity ?? 0}</td>
        <td class="truncate-cell">${shortDims}</td>
        <td>${prod.dimension_image_url ? `<img src="${prod.dimension_image_url}" class="table-img">` : '—'}</td>
        <td class="truncate-cell">${shortDesc}</td>
        <td style="text-align:right; white-space:nowrap;">
          <button class="btn-update"
            data-id="${enc(prod.id)}"
            data-name="${enc(prod.name)}"
            data-desc="${enc(prod.description)}"
            data-price="${enc(prod.base_price)}"
            data-cat="${enc(catId)}"
            data-coll="${enc(collId)}"
            data-dims="${enc(prod.dimensions)}"
            data-glb="${enc(prod.ar_model_url)}"
            data-stock="${enc(prod.stock_quantity ?? 0)}"
            data-qr="${enc(prod.qr_code_url)}"
            data-dimimg="${enc(prod.dimension_image_url)}"
            data-options="${enc(JSON.stringify(prod.options || []))}"
          >Update</button>
          <button class="btn-delete" data-id="${enc(prod.id)}">Delete</button>
        </td>
      </tr>
    `;
  }).join('');

  // ── Delegated event listeners (safe for dynamic rows) ──────────────────
  tableBody.removeEventListener('click', tableBody._productClickHandler);
  tableBody._productClickHandler = function (e) {
    const updateBtn = e.target.closest('.btn-update');
    if (updateBtn) {
      const d = updateBtn.dataset;
      openProductModal(
        'update',
        d.id, d.name, d.desc, d.price,
        d.cat, d.coll, d.dims, d.glb,
        d.stock, d.qr, d.dimimg
      );
      // Restore options into the builder
      loadOptionsIntoForm(d.options || '[]');
    }
    const deleteBtn = e.target.closest('.btn-delete');
    if (deleteBtn) {
      confirmDeleteProduct(deleteBtn.dataset.id);
    }
  };
  tableBody.addEventListener('click', tableBody._productClickHandler);
}

function openProductModal(type, id = '', name = '', description = '', price = '', categoryId = '', collectionId = '', dimensions = '', glbUrl = '', stock = 0, qrUrl = '', dimImgUrl = '') {
  console.log("Opening Product Modal:", { type, id, name, categoryId, collectionId, stock });
  const modal = document.getElementById("productModal");
  const title = document.getElementById("productModalTitle");
  const submitBtn = document.getElementById("modalProductSubmitBtn");

  title.textContent = type === 'add' ? 'Add New Product' : 'Update Product';
  submitBtn.textContent = type === 'add' ? 'Create Product' : 'Save Changes';
  modal.classList.remove("hidden");

  document.getElementById("modalProductId").value = id;
  document.getElementById("modalProductName").value = name;
  document.getElementById("modalProductDescription").value = description;
  document.getElementById("modalProductPrice").value = price;
  document.getElementById("modalProductCategory").value = categoryId;
  document.getElementById("modalProductCollection").value = collectionId;
  document.getElementById("modalProductDimensions").value = dimensions;
  document.getElementById("modalProductStock").value = stock;
  document.getElementById("modalProductGLBUrl").value = glbUrl;
  document.getElementById("modalProductQRUrl").value = qrUrl;
  document.getElementById("modalProductDimImageUrl").value = dimImgUrl;

  // Previews
  document.getElementById("modalDimImgPreview").src = dimImgUrl || "";
  document.getElementById("modalDimImgPreview").style.display = dimImgUrl ? "block" : "none";
  document.getElementById("modalQRImgPreview").src = qrUrl || "";
  document.getElementById("modalQRImgPreview").style.display = qrUrl ? "block" : "none";

  document.getElementById("imageSlotList").innerHTML = "";
  pendingProductImageUrls = [];

  // Options builder
  if (type === 'add') {
    clearOptionsForm();
  } else {
    // options will be passed via openProductModal when editing – handled by data-options attribute
    // The delegated listener calls loadOptionsIntoForm with the raw value
  }

  if (type === 'add') {
    title.textContent = "Add New Product";
    submitBtn.textContent = "Add Product";
  } else {
    title.textContent = "Update Product";
    submitBtn.textContent = "Update Product";
  }

  modal.classList.remove("hidden");
}

function closeProductModal() {
  document.getElementById("productModal").classList.add("hidden");
}

// ══════════════════════════════════════════════════════════════
//  OPTIONS BUILDER  – manages an array of {label, values[]} groups
// ══════════════════════════════════════════════════════════════
let _optionGroups = [];   // [{label:"Color", values:["Walnut","Oak"]}, ...]

/** Serialise _optionGroups → hidden JSON input */
function _syncOptionsField() {
  document.getElementById("modalProductOptions").value = JSON.stringify(_optionGroups);
}

/** Re-draw the #optionGroupsList container from _optionGroups */
function _renderOptionGroups() {
  const container = document.getElementById("optionGroupsList");
  if (!container) return;
  container.innerHTML = _optionGroups.map((group, gi) => `
    <div class="option-group-card" data-gi="${gi}">
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
        <span style="font-weight:700; color:#534C42; font-size:15px;">${group.label}</span>
        <button type="button" onclick="removeOptionGroup(${gi})"
          style="background:none; border:none; cursor:pointer; color:#c0392b; font-size:18px; line-height:1;"
          title="Remove group">✕</button>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:7px;">
        ${group.values.map((v, vi) => `
          <span class="option-chip">
            ${v}
            <button type="button" onclick="removeOptionChip(${gi},${vi})"
              style="background:none; border:none; cursor:pointer; color:#877769;
                     font-size:12px; margin-left:4px; padding:0; line-height:1;">✕</button>
          </span>`).join('')}
      </div>
    </div>`).join('');
  _syncOptionsField();
}

/** Add a new option group from the two inputs */
window.addOptionGroup = function () {
  const labelEl = document.getElementById("optionLabelInput");
  const valuesEl = document.getElementById("optionValuesInput");
  const label = (labelEl.value || "").trim();
  const rawVals = (valuesEl.value || "").split(",").map(v => v.trim()).filter(Boolean);

  if (!label) { labelEl.focus(); return; }
  if (!rawVals.length) { valuesEl.focus(); return; }

  // Merge into existing group with same label (case-insensitive)
  const existing = _optionGroups.find(g => g.label.toLowerCase() === label.toLowerCase());
  if (existing) {
    rawVals.forEach(v => { if (!existing.values.includes(v)) existing.values.push(v); });
  } else {
    _optionGroups.push({ label, values: rawVals });
  }

  labelEl.value = "";
  valuesEl.value = "";
  labelEl.focus();
  _renderOptionGroups();
};

/** Remove an entire option group */
window.removeOptionGroup = function (gi) {
  _optionGroups.splice(gi, 1);
  _renderOptionGroups();
};

/** Remove a single chip value from a group */
window.removeOptionChip = function (gi, vi) {
  _optionGroups[gi].values.splice(vi, 1);
  if (!_optionGroups[gi].values.length) _optionGroups.splice(gi, 1);
  _renderOptionGroups();
};

/** Populate the builder from a JSON string (used when editing a product) */
function loadOptionsIntoForm(optionsJson) {
  try {
    _optionGroups = (typeof optionsJson === 'string')
      ? JSON.parse(optionsJson || '[]')
      : (Array.isArray(optionsJson) ? optionsJson : []);
  } catch { _optionGroups = []; }
  _renderOptionGroups();
}

/** Reset options state (called when opening Add-new modal) */
function clearOptionsForm() {
  _optionGroups = [];
  const container = document.getElementById("optionGroupsList");
  if (container) container.innerHTML = "";
  _syncOptionsField();
}

async function uploadGLBFile(input) {
  if (!input.files || !input.files[0]) return;
  const file = input.files[0];
  const statusEl = document.createElement("span");
  statusEl.textContent = " Uploading GLB...";
  input.parentNode.appendChild(statusEl);

  try {
    const formData = new FormData();
    formData.append("file", file);
    // Assuming a general file upload endpoint
    const response = await fetch(`${API_BASE}/api/admin/upload-file/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}` },
      body: formData,
    });
    const data = await response.json();
    if (response.ok) {
      document.getElementById("modalProductGLBUrl").value = data.url;
      statusEl.textContent = " ✅ 3D Model Uploaded";
    } else {
      statusEl.textContent = " ❌ Upload failed";
    }
  } catch (err) {
    statusEl.textContent = " ❌ Error";
  }
}

async function loadCategoryOptions() {
  if (!accessToken) return;

  const [catRes, collRes] = await Promise.all([
    fetch(`${API_BASE}/api/admin/categories/`, { headers: { Authorization: `Bearer ${accessToken}` } }),
    fetch(`${API_BASE}/api/admin/collections/`, { headers: { Authorization: `Bearer ${accessToken}` } })
  ]);

  const [categories, collections] = await Promise.all([catRes.json(), collRes.json()]);

  const catSelect = document.getElementById("modalProductCategory");
  const collSelect = document.getElementById("modalProductCollection");

  if (catSelect) {
    catSelect.innerHTML = '<option value="">Select Category</option>' +
      categories.map(c => `<option value="${c.id}">${c.name}</option>`).join("");
  }
  if (collSelect) {
    collSelect.innerHTML = '<option value="">No Collection</option>' +
      collections.map(c => `<option value="${c.id}">${c.name}</option>`).join("");
  }
}

async function submitProduct() {
  if (!accessToken) return alert("Login first");

  const id = document.getElementById("modalProductId").value;
  const submitBtn = document.getElementById("modalProductSubmitBtn");
  const originalText = submitBtn.textContent;
  submitBtn.textContent = "Saving...";
  submitBtn.disabled = true;

  const formData = new FormData();
  formData.append("category", document.getElementById("modalProductCategory").value);
  const collId = document.getElementById("modalProductCollection").value;
  if (collId) formData.append("collection", collId);
  formData.append("name", document.getElementById("modalProductName").value.trim());
  formData.append("description", document.getElementById("modalProductDescription").value);
  formData.append("base_price", document.getElementById("modalProductPrice").value);
  formData.append("stock_quantity", document.getElementById("modalProductStock").value);
  formData.append("dimensions", document.getElementById("modalProductDimensions").value);
  formData.append("dimension_image_url", document.getElementById("modalProductDimImageUrl").value);
  formData.append("ar_model_url", document.getElementById("modalProductGLBUrl").value);
  formData.append("qr_code_url", document.getElementById("modalProductQRUrl").value);
  // Options: sync the builder one last time, then send the JSON string
  _syncOptionsField();
  formData.append("options", document.getElementById("modalProductOptions").value || "[]");

  if (!document.getElementById("modalProductName").value.trim()) {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
    return alert("Product name is required.");
  }

  const isUpdate = !!id;
  const url = isUpdate ? `${API_BASE}/api/admin/products/${id}/` : `${API_BASE}/api/admin/products/`;
  const method = isUpdate ? "PUT" : "POST";

  try {
    const response = await fetch(url, {
      method: method,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        // Content-Type is NOT set manually for FormData
      },
      body: formData,
    });

    const data = await response.json();

    if (response.ok) {
      const productId = isUpdate ? id : data.id;

      if (pendingProductImageUrls.length) {
        for (let i = 0; i < pendingProductImageUrls.length; i++) {
          await fetch(`${API_BASE}/api/admin/product-images/`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ product: productId, url: pendingProductImageUrls[i], sort_order: i }),
          });
        }
      }

      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
      closeProductModal();
      loadProducts();
      loadDashboard("stock");
    } else {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
      alert("Error: " + (data.detail || JSON.stringify(data)));
    }
  } catch (error) {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
    console.error("Error submitting product:", error);
  }
}

async function confirmDeleteProduct(id) {
  if (confirm("Are you sure you want to delete this product?")) {
    try {
      const response = await fetch(`${API_BASE}/api/admin/products/${id}/`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (response.ok) {
        loadProducts();
        loadDashboard("stock");
      } else {
        alert("Failed to delete product.");
      }
    } catch (error) {
      console.error("Error deleting product:", error);
    }
  }
}

// ================= COLLECTIONS MANAGEMENT =================
async function loadCollections() {
  if (!accessToken) return;
  try {
    const response = await fetch(`${API_BASE}/api/admin/collections/`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const collections = await response.json();
    const tableBody = document.getElementById("collectionTableBody");
    if (tableBody) {
      tableBody.innerHTML = collections.map(coll => {
        // Material split into separate words as badges
        const materialBadges = (coll.material || "").split(/[\s,]+/).filter(w => w).map(word =>
          `<span style="background:rgba(157, 141, 127, 0.2); padding:2px 8px; border-radius:12px; margin-right:4px; font-size:12px">${word}</span>`
        ).join("");

        const tagBadges = (coll.tags || "").split(/[\s,]+/).filter(t => t).map(tag =>
          `<span style="color:#9D8D7F; font-weight:bold; margin-right:8px; font-size:12px">#${tag}</span>`
        ).join("");

        return `
          <tr>
            <td><strong>${coll.name}</strong></td>
            <td style="max-width: 400px; line-height: 1.4;">${coll.description || '<span style="color:#aaa">No description</span>'}</td>
            <td>
              <div class="materials-column">
                <small style="color:#9D8D7F; display:block; margin-bottom:2px; font-weight:bold;">Materials:</small>
                ${materialBadges || '-'}
              </div>
              <div class="tags-column" style="margin-top: 10px;">
                <small style="color:#9D8D7F; display:block; margin-bottom:2px; font-weight:bold;">Tags:</small>
                ${tagBadges || '-'}
              </div>
            </td>
            <td>
              ${coll.image_url ? `<img src="${coll.image_url}" style="width:50px; height:50px; object-fit:cover; border-radius:8px;">` : '<span style="color:#aaa">No Image</span>'}
            </td>
            <td>${new Date(coll.created_at).toLocaleDateString()}</td>
            <td style="text-align: right;">
              <button class="btn-update" onclick="openCollectionModal('update', '${coll.id}', '${coll.name.replace(/'/g, "\\'")}', '${(coll.description || "").replace(/'/g, "\\'")}', '${coll.material || ''}', '${coll.tags || ''}', '${coll.image_url || ''}')">Edit</button>
              <button class="btn-delete" onclick="confirmDeleteCollection('${coll.id}')">Delete</button>
            </td>
          </tr>
        `;
      }).join("");
    }

    // Also update product modal select
    const productCollSelect = document.getElementById("modalProductCollection");
    if (productCollSelect) {
      productCollSelect.innerHTML = '<option value="">No Collection</option>' + collections.map(c => `<option value="${c.id}">${c.name}</option>`).join("");
    }
  } catch (err) { console.error(err); }
}

function openCollectionModal(type, id = '', name = '', desc = '', mat = '', tags = '', img = '') {
  const modal = document.getElementById("collectionModal");
  document.getElementById("modalCollectionId").value = id;
  document.getElementById("modalCollectionName").value = name;
  document.getElementById("modalCollectionDescription").value = desc;
  document.getElementById("modalCollectionMaterial").value = mat;
  document.getElementById("modalCollectionTags").value = tags;
  document.getElementById("modalCollectionImageUrl").value = img;
  document.getElementById("modalCollImgPreview").src = img;
  document.getElementById("modalCollImgPreview").style.display = img ? 'block' : 'none';

  document.getElementById("collectionModalTitle").textContent = type === 'add' ? 'Add Collection' : 'Edit Collection';
  modal.classList.remove("hidden");
}

function closeCollectionModal() {
  document.getElementById("collectionModal").classList.add("hidden");
}

async function submitCollection() {
  const id = document.getElementById("modalCollectionId").value;
  const payload = {
    name: document.getElementById("modalCollectionName").value,
    description: document.getElementById("modalCollectionDescription").value,
    material: document.getElementById("modalCollectionMaterial").value,
    tags: document.getElementById("modalCollectionTags").value,
    image_url: document.getElementById("modalCollectionImageUrl").value,
  };
  const isUpdate = !!id;
  const url = isUpdate ? `${API_BASE}/api/admin/collections/${id}/` : `${API_BASE}/api/admin/collections/`;
  const method = isUpdate ? "PUT" : "POST";

  const response = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (response.ok) {
    closeCollectionModal();
    loadCollections();
  } else {
    alert("Error saving collection");
  }
}

async function confirmDeleteCollection(id) {
  if (confirm("Delete this collection?")) {
    await fetch(`${API_BASE}/api/admin/collections/${id}/`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    loadCollections();
  }
}

// ================= ORDER PANEL =================
// ================= ORDER MANAGEMENT =================
async function loadOrders() {
  if (!accessToken) return alert("Login first");

  const response = await fetch(`${API_BASE}/api/admin/orders/`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  const orders = await response.json();
  const tableBody = document.getElementById("adminOrderTableBody");

  tableBody.innerHTML = orders.map(order => `
    <tr>
      <td><strong>${order.full_name || '-'}</strong></td>
      <td>${order.phone || '-'}</td>
      <td>${new Date(order.created_at).toLocaleString()}</td>
      <td>
        <span class="status-badge status-${(order.status || 'created').toLowerCase()}">
          ${order.status}
        </span>
      </td>
      <td><strong>${order.total} ${order.currency}</strong></td>
      <td style="text-align: right; white-space: nowrap;">
        <button class="btn-update" onclick="openOrderModal('admin', '${order.id}', '${order.status}')">Status</button>
        <button class="btn-update" onclick="openAdminOrderDetailModal('${order.id}')" style="background:#9D8D7F;">Details</button>
      </td>
    </tr>
  `).join("");
}

async function openAdminOrderDetailModal(id) {
  const modal = document.getElementById("adminOrderDetailsModal");
  const content = document.getElementById("adminOrderDetailContent");
  content.innerHTML = "Loading...";
  modal.classList.remove("hidden");

  try {
    const response = await fetch(`${API_BASE}/api/admin/orders/${id}/`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const order = await response.json();

    let itemsHtml = `
      <table class="data-table" style="margin-top: 10px; font-size: 14px;">
        <thead>
          <tr>
            <th>Product</th>
            <th>Qty</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${(order.items || []).map(item => `
            <tr>
              <td>${item.product_name}</td>
              <td>${item.quantity}</td>
              <td>${item.line_total} ${order.currency}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;

    content.innerHTML = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
        <div>
          <p><strong>Delivery Method:</strong> ${order.delivery_method || 'Standard'}</p>
          <p><strong>Payment Method:</strong> ${order.payment_method || 'Cash'}</p>
        </div>
        <div>
          <p><strong>Notes:</strong></p>
          <p style="background: #f9f5ee; padding: 10px; border-radius: 8px; border-left: 4px solid #9D8D7F;">${order.notes || 'No notes'}</p>
        </div>
      </div>
      <h4 style="margin-top: 20px;">Items</h4>
      ${itemsHtml}
      <div style="text-align: right; margin-top: 15px;">
        <strong>Grand Total: ${order.total} ${order.currency}</strong>
      </div>
    `;
  } catch (err) {
    content.innerHTML = "Error loading details.";
  }
}

function closeAdminOrderDetailModal() {
  document.getElementById("adminOrderDetailsModal").classList.add("hidden");
}

async function confirmDeleteOrder(id) {
  if (confirm("Are you sure you want to delete this order?")) {
    const response = await fetch(`${API_BASE}/api/admin/orders/${id}/`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (response.ok) {
      loadOrders();
      loadDashboard('admin');
    } else {
      alert("Failed to delete order.");
    }
  }
}

function openOrderModal(source, id, currentStatus) {
  const modal = document.getElementById("orderStatusModal");
  document.getElementById("modalOrderId").value = id;
  document.getElementById("modalOrderSource").value = source;
  document.getElementById("displayModalOrderId").textContent = id.slice(0, 8) + "...";
  document.getElementById("modalOrderStatusValue").value = currentStatus;

  modal.classList.remove("hidden");
}

function closeOrderModal() {
  document.getElementById("orderStatusModal").classList.add("hidden");
}

async function submitOrderStatus() {
  const id = document.getElementById("modalOrderId").value;
  const source = document.getElementById("modalOrderSource").value;
  const status = document.getElementById("modalOrderStatusValue").value;

  const response = await fetch(`${API_BASE}/api/admin/orders/${id}/`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  });

  if (response.ok) {
    closeOrderModal();
    if (source === 'admin') loadOrders();
    else loadDeliveryOrders();
    loadDashboard(source === 'admin' ? 'admin' : 'delivery');
  } else {
    alert("Failed to update order status");
  }
}

// ================= SHIPMENT PANEL =================
function toggleShipmentPanel() {
  document.getElementById("shipmentPanel").classList.toggle("hidden");
}

// (Disabled as we moved to a table/modal design)
function showShipmentForm(type) { }

async function loadShipments() {
  if (!accessToken) return alert("Login first");

  const response = await fetch(`${API_BASE}/api/delivery/shipments/`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  const shipments = await response.json();
  const tableBody = document.getElementById("shipmentTableBody");

  tableBody.innerHTML = shipments.map(ship => {
    const escapedCarrier = (ship.carrier || "").replace(/'/g, "\\'");
    const escapedTracking = (ship.tracking_number || "").replace(/'/g, "\\'");

    return `
      <tr>
        <td>
          <strong>Shipment ${ship.id.slice(0, 8)}...</strong><br>
          <small style="color:#888">UID: ${ship.id}</small>
        </td>
        <td>${ship.carrier || '<span style="color:#aaa">N/A</span>'}</td>
        <td>${ship.tracking_number || '<span style="color:#aaa">N/A</span>'}</td>
        <td>${ship.status}</td>
        <td style="text-align: right; white-space: nowrap;">
          <button class="btn-update" onclick="openShipmentModal('${ship.id}', '${escapedCarrier}', '${escapedTracking}', '${ship.status}')">Update</button>
        </td>
      </tr>
    `;
  }).join("");
}

function openShipmentModal(id, carrier, tracking, status) {
  const modal = document.getElementById("shipmentModal");
  document.getElementById("modalShipmentId").value = id;
  document.getElementById("displayModalShipmentId").textContent = id.slice(0, 8) + "...";
  document.getElementById("modalShipmentCarrier").value = carrier === 'null' ? '' : carrier;
  document.getElementById("modalShipmentTracking").value = tracking === 'null' ? '' : tracking;
  document.getElementById("modalShipmentStatusValue").value = status;

  modal.classList.remove("hidden");
}

function closeShipmentModal() {
  document.getElementById("shipmentModal").classList.add("hidden");
}

async function submitShipmentUpdate() {
  if (!accessToken) return alert("Login first");

  const id = document.getElementById("modalShipmentId").value;
  const tracking_number = document.getElementById("modalShipmentTracking").value;
  const carrier = document.getElementById("modalShipmentCarrier").value;
  const status = document.getElementById("modalShipmentStatusValue").value;

  const payload = { status, tracking_number, carrier };

  const response = await fetch(`${API_BASE}/api/delivery/shipments/${id}/`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (response.ok) {
    closeShipmentModal();
    loadShipments();
    loadDashboard("delivery");
  } else {
    alert("Failed to update shipment");
  }
}

// ================= PRODUCT SECTION TABS (Stock Dashboard) =================
// (Disabled as we moved to a table/modal design, but kept if needed for reference)
function showProductSection(type) { }

// ================= IMAGE UPLOAD =================
// Uploads a single image file and puts the returned URL into a target input.
async function previewAndUploadImage(fileInputId, urlInputId, previewId, statusId) {
  const fileInput = document.getElementById(fileInputId);
  const urlInput = document.getElementById(urlInputId);
  const preview = document.getElementById(previewId);
  const status = document.getElementById(statusId);
  if (!fileInput.files.length) return;

  const file = fileInput.files[0];
  // Show local preview immediately
  const localUrl = URL.createObjectURL(file);
  preview.src = localUrl;
  preview.style.display = "block";
  status.textContent = "Uploading...";

  if (!accessToken) { status.textContent = "Login first."; return; }

  const formData = new FormData();
  formData.append("image", file);

  try {
    const res = await fetch(`${API_BASE}/api/admin/upload-image/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}` },
      body: formData,
    });
    const data = await res.json();
    if (res.ok && data.url) {
      urlInput.value = data.url;
      status.textContent = "✓ Uploaded";
    } else {
      status.textContent = "Upload failed: " + JSON.stringify(data);
    }
  } catch (e) {
    status.textContent = "Upload error: " + e.message;
  }
}

// Stores uploaded image URLs for the Add Product form
let pendingProductImageUrls = [];

async function handleProductImageFiles(input) {
  if (!accessToken) return alert("Login first");
  const files = Array.from(input.files);
  const slotList = document.getElementById("imageSlotList");

  for (const file of files) {
    const formData = new FormData();
    formData.append("image", file);

    // Temporary pending slot
    const slotId = "slot_" + Date.now() + Math.random();
    const slot = document.createElement("div");
    slot.className = "image-slot";
    slot.id = slotId;
    const localUrl = URL.createObjectURL(file);
    slot.innerHTML = `<img src="${localUrl}" style="width:60px;height:60px;object-fit:cover;border-radius:6px;">
      <span class="slot-url">Uploading ${file.name}...</span>
      <button class="remove-img-btn" onclick="removeImageSlot('${slotId}', null)">✕</button>`;
    slotList.appendChild(slot);

    try {
      const res = await fetch(`${API_BASE}/api/admin/upload-image/`, {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        pendingProductImageUrls.push(data.url);
        slot.querySelector(".slot-url").textContent = data.url;
        slot.querySelector(".remove-img-btn").setAttribute("onclick", `removeImageSlot('${slotId}', '${data.url}')`);
      } else {
        slot.querySelector(".slot-url").textContent = "Failed: " + JSON.stringify(data);
      }
    } catch (e) {
      slot.querySelector(".slot-url").textContent = "Error: " + e.message;
    }
  }
  // Reset file input so same file can be picked again
  input.value = "";
}

function removeImageSlot(slotId, url) {
  document.getElementById(slotId)?.remove();
  if (url) pendingProductImageUrls = pendingProductImageUrls.filter((u) => u !== url);
}

// ================= DELIVERY — VIEW ORDERS =================
function toggleDeliveryOrderPanel() {
  document.getElementById("deliveryOrderPanel").classList.toggle("hidden");
}

async function loadDeliveryOrders() {
  if (!accessToken) return alert("Login first");

  const response = await fetch(`${API_BASE}/api/admin/orders/`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  const orders = await response.json();
  const tableBody = document.getElementById("deliveryOrderTableBody");

  tableBody.innerHTML = orders.map(order => `
    <tr>
      <td>
        <strong>Order ${order.id.slice(0, 8)}...</strong><br>
        <small style="color:#888">UID: ${order.id}</small>
      </td>
      <td><span class="status-badge status-${(order.status || 'created').toLowerCase()}">${order.status}</span></td>
      <td>${new Date(order.created_at).toLocaleString()}</td>
      <td style="text-align: right; white-space: nowrap;">
        <button class="btn-update" onclick="openOrderModal('delivery', '${order.id}', '${order.status}')">Update Status</button>
      </td>
    </tr>
  `).join("");
}

// ================= MARKETING ACTIONS =================
// (Duplicate functions removed, consolidated version moved above)


document.getElementById('togglePassword').addEventListener('click', function () {
  const passwordInput = document.getElementById('loginPassword');
  const icon = this;

  if (passwordInput.type === 'password') {
    passwordInput.type = 'text';
    icon.classList.remove('ri-eye-off-line');
    icon.classList.add('ri-eye-line');
  } else {
    passwordInput.type = 'password';
    icon.classList.remove('ri-eye-line');
    icon.classList.add('ri-eye-off-line');
  }
});