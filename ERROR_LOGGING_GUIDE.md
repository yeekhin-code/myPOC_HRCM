# Error Logging System - User Guide

This HR Case Management System now includes a comprehensive error logging and monitoring system.

## Features

### 1. **Automatic Error Capture**
- Global error handler catches unhandled JavaScript errors
- Promise rejection handler catches async errors
- React ErrorBoundary catches component rendering errors
- Manual error logging in critical operations

### 2. **Error Dashboard** (`/errors`)
Access the Error Dashboard from the main Dashboard to view:
- **Statistics**: Total errors, unresolved errors, critical/high counts, last 24 hours
- **Filtering**: By severity (critical/high/medium/low), category, and resolution status
- **Error Details**: Full stack traces, browser info, URL, component name, timestamps
- **Resolution Management**: Mark errors as resolved with notes
- **CSV Export**: Download error logs for external analysis
- **Bulk Operations**: Clear all logs when needed

### 3. **Error Severity Levels**
- **Critical**: System crashes, data loss, security issues
- **High**: Major functionality broken, API failures
- **Medium**: Non-critical features affected, network issues
- **Low**: Validation errors, user input issues

### 4. **Error Categories**
- **UI**: Component rendering errors, display issues
- **API**: Backend communication failures
- **Validation**: Form validation errors, data validation
- **Network**: Connectivity issues, timeout errors
- **System**: General system errors, storage issues
- **User Action**: User-triggered errors

## Using the Error Logger

### Automatic Logging (Already Configured)

The system automatically logs:
- React component crashes (via ErrorBoundary)
- Unhandled promise rejections
- Global JavaScript errors
- localStorage failures in ApplicationContext
- File upload failures in SubmissionForm
- Form validation errors in SubmissionForm

### Manual Logging in Your Code

Import the error logger:
```typescript
import {
  logError,
  logValidationError,
  logApiError,
  logNetworkError,
  logUserActionError
} from '../utils/errorLogger';
```

#### Examples:

**1. Log a general error:**
```typescript
try {
  // Some operation
} catch (error) {
  logError('Operation failed', error, 'ComponentName');
}
```

**2. Log a validation error:**
```typescript
if (!isValid) {
  logValidationError(
    'Invalid email format',
    'SubmissionForm',
    { email: userEmail }
  );
}
```

**3. Log an API error:**
```typescript
try {
  const response = await fetch('/api/endpoint');
} catch (error) {
  logApiError('API request failed', error, 'DataFetcher');
}
```

**4. Log a network error:**
```typescript
if (navigator.onLine === false) {
  logNetworkError('No internet connection', new Error('Offline'));
}
```

**5. Log a user action error:**
```typescript
logUserActionError(
  'Failed to delete application',
  'User clicked delete button',
  'Dashboard'
);
```

### Advanced Logging with Full Options

```typescript
import { ErrorLogger } from '../utils/errorLogger';

ErrorLogger.logError('Custom error message', {
  severity: 'high',
  category: 'api',
  error: errorObject,
  componentName: 'MyComponent',
  userId: 'user123',
  userAction: 'Clicked submit button',
  applicationId: 'app456',
  metadata: {
    customField1: 'value1',
    customField2: 'value2',
  }
});
```

## Error Dashboard Navigation

1. **From Main Dashboard**: Click the red "Errors" button in the header
2. **Direct URL**: Navigate to `/errors`

## Error Resolution Workflow

1. **View Error**: Click on an error in the Error Dashboard to expand details
2. **Analyze**: Review stack trace, metadata, and context
3. **Fix**: Make necessary code changes
4. **Resolve**: Click "Resolve" button, enter your name and resolution notes
5. **Verify**: Confirm the error doesn't recur
6. **Clean Up**: Delete resolved errors or clear all logs periodically

## Error Storage

- Errors are stored in browser localStorage
- Maximum 500 most recent errors kept
- Errors persist across browser sessions
- Use "Clear All" to reset error logs

## Best Practices

### 1. **Error Logging**
- Log errors at appropriate severity levels
- Include meaningful context in error messages
- Avoid logging sensitive user data (PII, passwords, tokens)
- Use metadata for additional debugging information

### 2. **Error Monitoring**
- Check Error Dashboard regularly
- Address critical and high severity errors immediately
- Review error trends (last 24 hours metric)
- Export logs for team review

### 3. **Error Resolution**
- Always add resolution notes when marking errors as resolved
- Include what fixed the error
- Document workarounds if permanent fix not possible
- Track recurring error patterns

### 4. **Performance**
- Error logging is lightweight and non-blocking
- Logs are written asynchronously
- Automatic cleanup prevents storage overflow
- Development mode includes console logging for debugging

## Error Categories Breakdown

### UI Errors
- Component rendering failures
- State management issues
- DOM manipulation errors
- CSS/styling conflicts

### API Errors
- Failed HTTP requests
- Invalid API responses
- Authentication failures
- Timeout errors

### Validation Errors
- Form field validation failures
- Data format mismatches
- Required field violations
- Business rule violations

### Network Errors
- Connection failures
- DNS resolution errors
- Offline mode issues
- Slow network timeouts

### System Errors
- localStorage quota exceeded
- Browser compatibility issues
- Memory limitations
- Unknown errors

### User Action Errors
- Invalid user operations
- Permission violations
- Unsupported actions
- Concurrent operation conflicts

## Accessing Error Context in Components

Use the ErrorContext to log errors from components:

```typescript
import { useErrorContext } from '../context/ErrorContext';

const MyComponent: React.FC = () => {
  const { logError } = useErrorContext();

  const handleOperation = () => {
    try {
      // operation
    } catch (error) {
      logError('Operation failed', {
        severity: 'high',
        category: 'system',
        error: error as Error,
        componentName: 'MyComponent',
      });
    }
  };

  return <div>...</div>;
};
```

## Troubleshooting

### Error Dashboard Not Loading
- Check browser console for errors
- Clear browser cache and reload
- Verify localStorage is enabled
- Check network connectivity

### Errors Not Being Logged
- Verify ErrorProvider wraps your app in App.tsx
- Check browser console for ErrorLogger errors
- Ensure localStorage has available space
- Verify import statements are correct

### Export Not Working
- Check browser popup blocker settings
- Verify file download permissions
- Try different browser if issue persists

## Future Enhancements

Potential improvements for the error logging system:
- Server-side error persistence
- Email notifications for critical errors
- Error analytics and trends
- Automated error grouping
- Integration with monitoring services (Sentry, LogRocket)
- Real-time error alerts
- Error replay functionality
- Source map integration for production errors

---

**Note**: This error logging system is client-side only. For production applications, consider implementing server-side error logging and monitoring for comprehensive error tracking.
