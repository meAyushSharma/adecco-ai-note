import React from 'react'

const Notes = (notes:any) => {
  return (
    notes.map((item, key) => (
        <div>
            <div key={key}>
                Title: {item.title}
            </div>
            <div>
                Content: {item.content}
            </div>
        </div>
    ))
  )
}

export default Notes