# Note Taking app architecture

## Routes    
api/create => done
body =>
1. title
2. content
3. labels : [] optional

api/notes => [auth header] => half done
Auth middleware => identity verification => fetch notes from db => send to frontend

api/edit =>  done
body =>
1. id
2. updated content
3. labels [] optional

api/delete => done
[id] => delete everything
confirmation (from ui)

/user => post =>  done
body =>
1. name
2. email
3. password
