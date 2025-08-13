# Petri Net - Supermarket Cashier

## Description
This project is an interactive implementation of a **Petri Net** (PN) modeling the operation of a supermarket cashier. It simulates the flow of customers in a queue, the occupancy of the cashier, and customer service, while providing a graphical visualization and analysis of the system's properties (mutual exclusion, repetitiveness, liveness).

The project is developed using **React** and **TypeScript**, with an intuitive user interface to interact with the model. Users can manually trigger transitions, add customers, enable autoplay mode, and observe the evolution of the marking and the system's properties.

## Features
- **Graphical Visualization**: Displays the Petri Net with places (circles), transitions (rectangles), arcs, and tokens representing the system's state.
- **Interactivity**:
  - Manual triggering of enabled transitions.
  - Autoplay mode for continuous simulation.
  - Manual addition of customers to the queue.
  - System reset to the initial state.
- **Analysis of Properties**:
  - Verification of **mutual exclusion** between free and occupied cashier.
  - Detection of **repetitiveness** (return to initial state M0).
  - Tracking of **liveness** (have all transitions been fired?).
- **History**: Table of successive markings to track system evolution.
- **User Interface**: Clean design with buttons to control the simulation and information panels.

## Petri Net Structure
The net models a supermarket cashier with the following elements:
- **Places**:
  - **P1**: Queue (number of customers waiting).
  - **P2**: Free cashier (cashier availability).
  - **P3**: Occupied cashier (a customer being served).
  - **P4**: Served customers (number of customers served).
- **Transitions**:
  - **T1**: A customer starts paying (consumes one token from P1 and P2, produces one token in P3).
  - **T2**: A customer finishes and leaves (consumes one token from P3, produces one token in P2 and P4).
- **Initial Marking (M0)**: [2, 1, 0, 0] (2 customers waiting, 1 free cashier, 0 occupied cashier, 0 served customers).

## Prerequisites
- **Node.js** (>= 16.x)
- **npm** or **yarn**
- A modern browser (Chrome, Firefox, etc.)

## Installation
1. Clone the repository:
   ```bash
   git clone <repository-URL>
   cd supermarket-cashier-petri-net

2. Install dependencies:
   ```bash
   npm install

3. Start the application:
   ```bash
   npm start

## File structure
   ```bash
    ├── src/
    │   ├── components/
    │   │   └── SupermarketCashierPetriNet.tsx  # Main Petri Net component
    │   ├── App.tsx                            # Application entry point
    │   ├── SupermarketCashierPetriNet.css     # Styles for the component
    ├── public/
    │   └── index.html                         # HTML template
    ├── package.json                           # Dependencies and scripts
    └── README.md                              # This file
