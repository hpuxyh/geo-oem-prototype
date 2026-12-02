function normalizeOrderStatus(status, version) {
  if (status === '待派单' || status === '待启动') {
    return version === '工具版' ? '使用中' : '优化中';
  }
  return status;
}
