import express, { type Application, type Request, type Response } from "express";
import { Pool, Result } from 'pg'
import config from "./config/env";


const app: Application = express()
const port = config.port


app.use(express.json()) // json format
app.use(express.text()) // text format
app.use(express.urlencoded({ extended: true })) //encoded 

const pool = new Pool({
  connectionString: config.connectionString as string
})


const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(30),
        email VARCHAR(30) UNIQUE NOT NULL,
        password VARCHAR(20) NOT NULL,
        is_active BOOLEAN DEFAULT TRUE,
        age INT,
        create_at TIMESTAMP DEFAULT NOW(),
        update_at TIMESTAMP DEFAULT NOW()
      )
    `)
    console.log('Database connected successfully!')
  } catch (error) {
    console.log(error)
  }
}
initDB()


//& GET ROOT DIRECTORY
app.get('/', (req: Request, res: Response) => {
  // res.send('hello express')
  res.status(200).json({
    "message": "Express Server",
    "authon": "Shahdat"
  })
})


//& POST METHOD()
app.post('/api/users', async (req: Request, res: Response) => {
  try {
    // console.log(req.body)

    const body = req.body;
    const { name, email, password, age } = body
    const result = await pool.query(
      `
        INSERT INTO users (name, email, password, age) VALUES ($1, $2, $3, $4)
        RETURNING *
    `, [name, email, password, age]);


    const response = {
      status: true,
      message: 'User created successfully!',
      statusCode: 201,
      data: result.rows[0]
    }
    // console.log(response)
    res.status(201).json(response)
  }
  catch (error: any) {
    const response = {
      status: false,
      message: error.message,
      statusCode: 500,
      data: error
    }
    res.status(500).json(response)
  }
})


//& GET ALL USERS
app.get('/api/users', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `
        SELECT * FROM users
    `);

    // console.log(result.rows)

    const response = {
      status: true,
      message: "Users retrive successfully!",
      statusCode: 200,
      data: result.rows
    }
    res.status(200).json(response)
  }
  catch (error: any) {
    const response = {
      status: false,
      message: error.message,
      statusCode: 500,
      data: error
    }
    res.status(500).json(response)
  }
})



//& GET SINGLE USER
app.get('/api/users/:id', async (req: Request, res: Response) => {
  const id = Number((req.params).id)
  // console.log(typeof id, id)

  try {
    const result = await pool.query(`
      SELECT * FROM users WHERE id = $1  
    `, [id]);

    if (result.rows.length === 0) {
      const response = {
        status: false,
        message: "not found",
        statusCode: 404,
      }
      return res.status(404).json(response)
    }
    const response = {
      status: true,
      message: "User retrive successfully!",
      statusCode: 200,
      data: result.rows
    }
    return res.status(200).json(response)
  } catch (error: any) {
    const response = {
      status: false,
      message: error.message,
      statusCode: 500,
      data: error
    }
    res.status(500).json(response)
  }
})


//& PUT METHOD
app.put('/api/users/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id)
  // console.log(id)
  const { name, password, age, is_active } = req.body
  // console.log(name, password, age, is_active)

  try {
    const result = await pool.query(`
    UPDATE users 
    SET name = COALESCE($1, name), 
    password = COALESCE($2, password), 
    age = COALESCE($3, age), 
    is_active = COALESCE($4, is_active)
    WHERE id = $5
    RETURNING *
  `, [name, password, age, is_active, id])

    if (result.rows.length === 0) {
      const response = {
        status: false,
        message: "not found",
        statusCode: 404,
      }
      return res.status(404).json(response)
    }
    const response = {
      status: true,
      message: "User updated successfully!",
      statusCode: 200,
      data: result.rows
    }
    return res.status(200).json(response)
  } catch (error: any) {
    const response = {
      status: false,
      message: error.message,
      statusCode: 500,
      data: error
    }
    res.status(500).json(response)
  }
})


//& DELETE METHOD
app.delete('/api/users/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id)
  // console.log(id)

  try {
    const result = await pool.query(`
      DELETE FROM users
      WHERE id = $1
  `, [id])

    if (result.rowCount === 0) {
      const response = {
        status: false,
        message: "not found",
        statusCode: 404,
      }
      return res.status(404).json(response)
    }
    const response = {
      status: true,
      message: "User deleted successfully!",
      statusCode: 200,
    }
    return res.status(200).json(response)

  } catch (error: any) {
    const response = {
      status: false,
      message: error.message,
      statusCode: 500,
      data: error
    }
    res.status(500).json(response)
  }
})


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
