/**
 * @swagger
 * /api/v1/health:
 *   get:
 *     summary: Health check
 *     tags: [Health]
 *     security: []
 *     responses:
 *       200:
 *         description: API is running
 */
/**
 * @swagger
 * /api/v1/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name: { type: string, example: "John Doe" }
 *               email: { type: string, format: email, example: "john@example.com" }
 *               password: { type: string, minLength: 6, example: "secret123" }
 *     responses:
 *       201:
 *         description: User registered, returns token and user
 *       400:
 *         description: Validation error
 *       409:
 *         description: Email already exists
 */
/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     summary: Login
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200:
 *         description: Returns token and user
 *       401:
 *         description: Invalid email or password
 */
/**
 * @swagger
 * /api/v1/auth/me:
 *   get:
 *     summary: Get current user (protected)
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Current user
 *       401:
 *         description: Not authorized
 */
/**
 * @swagger
 * /api/v1/tasks:
 *   get:
 *     summary: List tasks (user: own, admin: all)
 *     tags: [Tasks]
 *     responses:
 *       200:
 *         description: Array of tasks
 *       401:
 *         description: Not authorized
 *   post:
 *     summary: Create a task
 *     tags: [Tasks]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title: { type: string }
 *     responses:
 *       201:
 *         description: Created task
 *       400:
 *         description: Validation error
 *       401:
 *         description: Not authorized
 */
/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   get:
 *     summary: Get one task
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Task
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Access denied
 *       404:
 *         description: Task not found
 *   put:
 *     summary: Update task (title, completed)
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               completed: { type: boolean }
 *     responses:
 *       200:
 *         description: Updated task
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Access denied
 *       404:
 *         description: Task not found
 *   delete:
 *     summary: Delete task
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Task deleted
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Access denied
 *       404:
 *         description: Task not found
 */
