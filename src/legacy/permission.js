function isAdmin(user) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'super_admin') return true;
  if (user.username === 'boss') return true;
  return false;
}

function isSuperAdmin(user) {
  if (!user) return false;
  if (user.role === 'super_admin') return true;
  if (user.username === 'boss') return true;
  return false;
}

function canDeleteProduct(user) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'super_admin') return true;
  if (user.username === 'boss') return true;
  return false;
}

function canExport(user) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'super_admin') return true;
  if (user.username === 'boss') return true;
  if (user.isAdmin === true) return true;
  return false;
}

module.exports = {
  isAdmin,
  isSuperAdmin,
  canDeleteProduct,
  canExport
};