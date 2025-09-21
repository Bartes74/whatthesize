# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e4]:
    - generic [ref=e5]:
      - heading "Sign in to SizeVault" [level=2] [ref=e6]
      - paragraph [ref=e7]:
        - text: Or
        - link "create a new account" [ref=e8]:
          - /url: /register
    - generic [ref=e9]:
      - generic [ref=e10]:
        - generic [ref=e11]: Email
        - textbox "Email" [ref=e12]: test@example.com
      - generic [ref=e13]:
        - generic [ref=e14]: Password
        - textbox "Password" [ref=e15]: wrongpassword
      - generic [ref=e16]: "HTTP 401: Unauthorized"
      - button "Sign in" [ref=e17]
  - generic [ref=e18]:
    - img [ref=e20]
    - button "Open Tanstack query devtools" [ref=e88] [cursor=pointer]:
      - img [ref=e89] [cursor=pointer]
  - generic [ref=e161] [cursor=pointer]:
    - button "Open Next.js Dev Tools" [ref=e162] [cursor=pointer]:
      - img [ref=e163] [cursor=pointer]
    - generic [ref=e168] [cursor=pointer]:
      - button "Open issues overlay" [ref=e169] [cursor=pointer]:
        - generic [ref=e170] [cursor=pointer]:
          - generic [ref=e171] [cursor=pointer]: "0"
          - generic [ref=e172] [cursor=pointer]: "1"
        - generic [ref=e173] [cursor=pointer]: Issue
      - button "Collapse issues badge" [ref=e174] [cursor=pointer]:
        - img [ref=e175] [cursor=pointer]
  - alert [ref=e177]
```