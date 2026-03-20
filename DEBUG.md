# 工作流调用调试指南

## 当前问题

工作流ID `7616628673734590490` 返回错误：
```json
{
  "code": 4200,
  "msg": "Workflow not found. Please verify the workflow exists."
}
```

## 可能原因

1. **工作流ID错误** - ID不正确
2. **权限问题** - API Key没有访问权限
3. **工作流未发布** - 工作流未发布或已删除

## 解决步骤

### 1. 获取正确的Workflow ID

登录扣子平台：https://www.coze.cn/

路径：工作台 → 工作流 → 选择你的工作流 → 查看详情 → 复制Workflow ID

### 2. 确认工作流配置

- 工作流状态：已发布
- 输入参数：`current_date` (字符串类型)
- API Key：有访问权限

### 3. 测试工作流

在扣子平台上手动测试工作流，确保能正常运行。

### 4. 更新配置

在后台管理页面：
1. 输入正确的Workflow ID
2. 点击"保存配置"
3. 点击"启动工作流"测试

## API调用示例

```bash
curl -X POST https://api.coze.cn/v1/workflow/run \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_API_KEY' \
  -d '{
    "workflow_id": "YOUR_WORKFLOW_ID",
    "parameters": {
      "input": {
        "current_date": "2026-03-20"
      }
    }
  }'
```

## 预期成功响应

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "execute_id": "xxx",
    "output": "..."
  }
}
```

## 错误码说明

- **4200**: 工作流未找到
- **4000**: API端点错误
- **4010**: 认证失败（API Key错误）
- **4300**: 参数错误

## 需要帮助？

请提供：
1. 正确的Workflow ID
2. 工作流的输入参数名称（如果不是current_date）
3. API Key是否有权限访问该工作流
