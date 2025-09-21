# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e4]:
    - generic [ref=e5]:
      - heading "Sign in to SizeVault" [level=2] [ref=e6]
      - paragraph [ref=e7]:
        - text: Or
        - link "create a new account" [ref=e8] [cursor=pointer]:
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
    - button "Open Tanstack query devtools" [ref=e68] [cursor=pointer]:
      - img [ref=e69] [cursor=pointer]
  - generic [ref=e121] [cursor=pointer]:
    - button "Open Next.js Dev Tools" [ref=e122] [cursor=pointer]:
      - img [ref=e123] [cursor=pointer]
    - generic [ref=e126] [cursor=pointer]:
      - button "Open issues overlay" [ref=e127] [cursor=pointer]:
        - generic [ref=e128] [cursor=pointer]:
          - generic [ref=e129] [cursor=pointer]: "0"
          - generic [ref=e130] [cursor=pointer]: "1"
        - generic [ref=e131] [cursor=pointer]: Issue
      - button "Collapse issues badge" [ref=e132] [cursor=pointer]:
        - img [ref=e133] [cursor=pointer]
  - alert [ref=e135]
```