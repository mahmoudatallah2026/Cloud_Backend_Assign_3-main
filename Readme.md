# Cloud Backend Assignment 3

## Project Name

Cloud Todo App

## Project Description

Cloud Todo App is a simple task management web application connected to Firebase Firestore as a cloud backend database.

The application allows the user to add tasks, display tasks, update task status, and manage task data through a web interface. Task data is stored in Cloud Firestore instead of local storage.

## Technologies Used

* HTML
* CSS
* JavaScript
* Firebase
* Cloud Firestore
* Git
* GitHub

## Cloud Backend

Firebase Firestore was used as the cloud backend database for this project.

The application connects to Firestore using Firebase configuration and stores task data inside a collection named:

```text
tasks
```

Each task document contains fields such as:

```text
title
note
priority
date
start
end
done
created
createdAt
```

## CRUD Operations

### Create

The user can add a new task using the task form.
The task is saved to Firestore using `addDoc()`.

### Read

The application reads task data from Firestore and displays it in the user interface.
The data is retrieved in real time using `onSnapshot()`.

### Update

The user can mark a task as completed or edit task information.
The task document is updated in Firestore using `updateDoc()`.

### Delete

The application also includes a delete feature.
Tasks can be removed from Firestore using `deleteDoc()`.

## Main Features

* Add new tasks
* Display tasks from Firestore
* Mark tasks as completed
* Edit task information
* Delete tasks
* Search tasks
* Filter tasks by status
* Progress percentage update
* Firebase Firestore integration

## Project Files

```text
Cloud_Backend_Assign_3
│
├── index.html
├── style.css
├── app-v3.js
└── README.md
```

## How to Run

1. Open the project folder in Visual Studio Code.
2. Open `index.html` using Live Server.
3. Add a new task from the application.
4. Check Firebase Firestore to see the task stored inside the `tasks` collection.

## GitHub Repository

Add the GitHub repository link here:

```text
[GitHub Repository Link]
```

## Conclusion

This project demonstrates how to connect a frontend web application to a cloud backend using Firebase Firestore. It implements Create, Read, and Update operations and shows how task data can be stored and synchronized with a cloud database.
