import React from 'react'

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'a-scene': any
      'a-assets': any
      'a-camera': any
      'a-entity': any
      'a-plane': any
      'a-ring': any
      'a-video': any
    }
  }

  namespace React.JSX {
    interface IntrinsicElements {
      'a-scene': any
      'a-assets': any
      'a-camera': any
      'a-entity': any
      'a-plane': any
      'a-ring': any
      'a-video': any
    }
  }
}
