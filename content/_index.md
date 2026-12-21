---
# Leave the homepage title empty to use the site title
title: ""
date: 2022-10-24
type: landing

design:
  spacing: "3rem"

sections:
  - block: resume-biography-3
    content:
      username: admin
      text: ""
      button:
        text: Download CV
        url: https://drive.google.com/file/d/1ctTnR-DydEJh7jDuj1W6OX_okGckps8W/view?usp=share_link
    design:
      css_class: dark
      background:
        color: black
        image:
          filename: stacked-peaks.svg
          filters:
            brightness: 1.0
          size: cover
          position: center
          parallax: false

  - block: collection
    id: grants
    content:
      title: Active Grants
      filters:
        folders: [grant]
        tag: active grant
    design:
      view: article-grid
      fill_image: false
      columns: 2

  - block: collection
    id: publications
    content:
      title: Recent Publications
      text: ""
      filters:
        folders: [publication]
    design:
      view: citation

  - block: collection
    id: projects
    content:
      title: Projects
      filters:
        folders: [projects]
        tag: active project
    design:
      view: article-grid
      fill_image: false
      columns: 2

  - block: collection
    id: courses
    content:
      title: Courses
      count: 0
      filters:
        folders: [teaching]
        tags:
          - current semester
          - proposed course
    design:
      view: article-grid
      fill_image: false
      columns: 2

  - block: collection
    id: events
    content:
      title: Recent & Upcoming Events
      filters:
        folders: [event]
    design:
      view: article-grid
      fill_image: false
      columns: 2

  - block: collection
    id: facility
    content:
      title: Facilities
      filters:
        folders: [facility]
    design:
      view: article-grid
      fill_image: false
      columns: 2
---
