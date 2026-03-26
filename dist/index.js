import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { cors } from "hono/cors";
import pg from "pg";
import * as fs from "fs";
import * as path from "path";
import OpenAI from "openai";
import sgMail from "@sendgrid/mail";
async function hashPassword(password) {
  const encoder = new TextEncoder();
  const salt = crypto.randomUUID();
  const data = encoder.encode(password + salt);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${salt}:${hashHex}`;
}
async function verifyPassword(password, hash) {
  const [salt, originalHash] = hash.split(":");
  if (!salt || !originalHash) return false;
  const encoder = new TextEncoder();
  const data = encoder.encode(password + salt);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  return hashHex === originalHash;
}
async function createToken(payload, secret = "demo-secret-key") {
  const header = { alg: "HS256", typ: "JWT" };
  const exp = Math.floor(Date.now() / 1e3) + 24 * 60 * 60;
  const fullPayload = { ...payload, exp };
  const headerBase64 = btoa(JSON.stringify(header));
  const payloadBase64 = btoa(JSON.stringify(fullPayload));
  const signatureInput = `${headerBase64}.${payloadBase64}`;
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret);
  const key = await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(signatureInput)
  );
  const signatureArray = Array.from(new Uint8Array(signatureBuffer));
  const signatureBase64 = btoa(String.fromCharCode(...signatureArray)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
  return `${headerBase64}.${payloadBase64}.${signatureBase64}`;
}
async function verifyToken(token, secret = "demo-secret-key") {
  try {
    const [headerBase64, payloadBase64, signatureBase64] = token.split(".");
    if (!headerBase64 || !payloadBase64 || !signatureBase64) return null;
    const signatureInput = `${headerBase64}.${payloadBase64}`;
    const encoder = new TextEncoder();
    const keyData = encoder.encode(secret);
    const key = await crypto.subtle.importKey(
      "raw",
      keyData,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const signatureBytes = Uint8Array.from(
      atob(signatureBase64.replace(/-/g, "+").replace(/_/g, "/")),
      (c) => c.charCodeAt(0)
    );
    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      signatureBytes,
      encoder.encode(signatureInput)
    );
    if (!isValid) return null;
    const payload = JSON.parse(atob(payloadBase64));
    if (payload.exp < Math.floor(Date.now() / 1e3)) {
      return null;
    }
    return payload;
  } catch (error) {
    return null;
  }
}
function extractToken(authHeader) {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.substring(7);
}
const auth$1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  createToken,
  extractToken,
  hashPassword,
  verifyPassword,
  verifyToken
}, Symbol.toStringTag, { value: "Module" }));
const { Pool } = pg;
let pool = null;
function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL
    });
  }
  return pool;
}
async function query(sql, params = []) {
  const client = await getPool().connect();
  try {
    const result = await client.query(sql, params);
    return result.rows;
  } finally {
    client.release();
  }
}
async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  return rows[0] || null;
}
async function execute(sql, params = []) {
  var _a;
  const client = await getPool().connect();
  try {
    const result = await client.query(sql + " RETURNING id", params);
    return {
      rowCount: result.rowCount || 0,
      insertedId: (_a = result.rows[0]) == null ? void 0 : _a.id
    };
  } catch (e) {
    const result = await client.query(sql, params);
    return { rowCount: result.rowCount || 0 };
  } finally {
    client.release();
  }
}
async function getUserByEmail(email2) {
  return queryOne("SELECT * FROM users WHERE email = $1 AND is_active = true", [email2]);
}
async function getUserById(id) {
  return queryOne("SELECT * FROM users WHERE id = $1 AND is_active = true", [id]);
}
async function createUser(email2, passwordHash, role, fullName, studentId = null) {
  const result = await execute(
    "INSERT INTO users (email, password_hash, role, full_name, student_id) VALUES ($1, $2, $3, $4, $5)",
    [email2, passwordHash, role, fullName, studentId]
  );
  return result.insertedId;
}
async function getActiveCohorts() {
  return query("SELECT * FROM cohorts WHERE is_active = true ORDER BY year DESC");
}
async function getCohortById(id) {
  return queryOne("SELECT * FROM cohorts WHERE id = $1", [id]);
}
async function getStudentEnrollment(studentId) {
  return queryOne(`
    SELECT e.*, c.name as cohort_name, c.year
    FROM enrollments e
    JOIN cohorts c ON e.cohort_id = c.id
    WHERE e.student_id = $1 AND e.status = 'active' AND c.is_active = true
    LIMIT 1
  `, [studentId]);
}
async function enrollStudent(studentId, cohortId) {
  await execute(
    "INSERT INTO enrollments (student_id, cohort_id, status) VALUES ($1, $2, $3)",
    [studentId, cohortId, "active"]
  );
}
async function getPublishedLessons() {
  return query(
    "SELECT * FROM lessons WHERE is_published = true ORDER BY order_index, lesson_number"
  );
}
async function getLessonById(id) {
  return queryOne("SELECT * FROM lessons WHERE id = $1", [id]);
}
async function getAssignmentsByCohort(cohortId) {
  return query(`
    SELECT a.*, l.title as lesson_title, l.lesson_number
    FROM assignments a
    LEFT JOIN lessons l ON a.lesson_id = l.id
    WHERE a.cohort_id = $1
    ORDER BY a.due_date ASC
  `, [cohortId]);
}
async function getStudentAttendanceRate(studentId, cohortId) {
  const result = await queryOne(`
    SELECT 
      COUNT(*)::text as total,
      SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END)::text as present
    FROM attendance
    WHERE student_id = $1 AND cohort_id = $2
  `, [studentId, cohortId]);
  if (!result || parseInt(result.total) === 0) return 0;
  return Math.round(parseInt(result.present) / parseInt(result.total) * 100);
}
async function getStudentProgress(studentId) {
  const result = await queryOne(`
    SELECT 
      COUNT(*)::text as total,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END)::text as completed
    FROM progress
    WHERE student_id = $1
  `, [studentId]);
  return {
    total: parseInt((result == null ? void 0 : result.total) || "0"),
    completed: parseInt((result == null ? void 0 : result.completed) || "0")
  };
}
async function getCohortStats(cohortId) {
  const students = await queryOne(
    "SELECT COUNT(*)::text as count FROM enrollments WHERE cohort_id = $1 AND status = 'active'",
    [cohortId]
  );
  const avgAttendance = await queryOne(`
    SELECT AVG(rate)::text as avg_rate FROM (
      SELECT 
        student_id,
        (SUM(CASE WHEN status = 'present' THEN 1.0 ELSE 0 END) / COUNT(*)) * 100 as rate
      FROM attendance
      WHERE cohort_id = $1
      GROUP BY student_id
    ) sub
  `, [cohortId]);
  return {
    totalStudents: parseInt((students == null ? void 0 : students.count) || "0"),
    averageAttendance: Math.round(parseFloat((avgAttendance == null ? void 0 : avgAttendance.avg_rate) || "0"))
  };
}
async function updateLastLogin(userId) {
  await execute("UPDATE users SET last_login = NOW() WHERE id = $1", [userId]);
}
const auth = new Hono();
auth.post("/login", async (c) => {
  try {
    const { email: email2, password } = await c.req.json();
    if (!email2 || !password) {
      return c.json({
        success: false,
        error: "Email and password are required"
      }, 400);
    }
    const user = await getUserByEmail(email2);
    if (!user) {
      return c.json({
        success: false,
        error: "Invalid email or password"
      }, 401);
    }
    const isValidPassword = await verifyPassword(password, user.password_hash);
    if (!isValidPassword) {
      return c.json({
        success: false,
        error: "Invalid email or password"
      }, 401);
    }
    await updateLastLogin(user.id);
    const token = await createToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });
    return c.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          fullName: user.full_name,
          studentId: user.student_id,
          company: user.company,
          department: user.department,
          jobTitle: user.job_title,
          workExperienceYears: user.work_experience_years
        }
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    return c.json({
      success: false,
      error: "Login failed"
    }, 500);
  }
});
auth.post("/register", async (c) => {
  try {
    const { email: email2, password, fullName, studentId } = await c.req.json();
    if (!email2 || !password || !fullName) {
      return c.json({
        success: false,
        error: "Email, password, and full name are required"
      }, 400);
    }
    const existingUser = await getUserByEmail(email2);
    if (existingUser) {
      return c.json({
        success: false,
        error: "Email already registered"
      }, 409);
    }
    const passwordHash = await hashPassword(password);
    const userId = await createUser(
      email2,
      passwordHash,
      "student",
      fullName,
      studentId || null
    );
    const cohorts = await getActiveCohorts();
    if (cohorts.length > 0) {
      await enrollStudent(userId, cohorts[0].id);
    }
    const token = await createToken({
      userId,
      email: email2,
      role: "student"
    });
    return c.json({
      success: true,
      data: {
        token,
        user: {
          id: userId,
          email: email2,
          role: "student",
          fullName,
          studentId
        }
      },
      message: "Registration successful"
    });
  } catch (error) {
    console.error("Registration error:", error);
    return c.json({
      success: false,
      error: "Registration failed"
    }, 500);
  }
});
auth.get("/me", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    if (!authHeader) {
      return c.json({
        success: false,
        error: "Not authenticated"
      }, 401);
    }
    return c.json({
      success: true,
      data: { message: "Auth middleware will handle this" }
    });
  } catch (error) {
    return c.json({
      success: false,
      error: "Failed to get user info"
    }, 500);
  }
});
const lessons = new Hono();
lessons.get("/", async (c) => {
  try {
    const allLessons = await getPublishedLessons();
    const groupedLessons = allLessons.reduce((acc, lesson) => {
      const module = lesson.module || "Other";
      if (!acc[module]) {
        acc[module] = [];
      }
      acc[module].push(lesson);
      return acc;
    }, {});
    return c.json({
      success: true,
      data: {
        lessons: allLessons,
        groupedByModule: groupedLessons,
        totalLessons: allLessons.length
      }
    });
  } catch (error) {
    console.error("Get lessons error:", error);
    return c.json({
      success: false,
      error: "Failed to fetch lessons"
    }, 500);
  }
});
lessons.get("/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    if (isNaN(id)) {
      return c.json({
        success: false,
        error: "Invalid lesson ID"
      }, 400);
    }
    const lesson = await getLessonById(id);
    if (!lesson) {
      return c.json({
        success: false,
        error: "Lesson not found"
      }, 404);
    }
    const materials = await query(
      "SELECT * FROM lesson_materials WHERE lesson_id = $1",
      [id]
    );
    return c.json({
      success: true,
      data: {
        lesson,
        materials: materials || []
      }
    });
  } catch (error) {
    console.error("Get lesson error:", error);
    return c.json({
      success: false,
      error: "Failed to fetch lesson"
    }, 500);
  }
});
lessons.post("/:id/progress", async (c) => {
  try {
    return c.json({
      success: true,
      message: "Progress updated"
    });
  } catch (error) {
    console.error("Update progress error:", error);
    return c.json({
      success: false,
      error: "Failed to update progress"
    }, 500);
  }
});
async function requireAuth(c, next) {
  const authHeader = c.req.header("Authorization") || null;
  const token = extractToken(authHeader);
  if (!token) {
    return c.json({ success: false, error: "No authentication token provided" }, 401);
  }
  const payload = await verifyToken(token);
  if (!payload) {
    return c.json({ success: false, error: "Invalid or expired token" }, 401);
  }
  c.set("user", payload);
  await next();
}
function requireRole(...roles) {
  return async (c, next) => {
    const user = c.get("user");
    if (!user || !roles.includes(user.role)) {
      return c.json({
        success: false,
        error: `Access denied. Required role: ${roles.join(" or ")}`
      }, 403);
    }
    await next();
  };
}
const requireProfessor = requireRole("professor", "admin");
const dashboard = new Hono();
dashboard.use("/*", requireAuth);
dashboard.get("/student/:userId", async (c) => {
  try {
    const userId = parseInt(c.req.param("userId"));
    const tokenUser = c.get("user");
    if (tokenUser.userId !== userId && tokenUser.role === "student") {
      return c.json({
        success: false,
        error: "Access denied"
      }, 403);
    }
    const user = await getUserById(userId);
    if (!user) {
      return c.json({
        success: false,
        error: "User not found"
      }, 404);
    }
    const enrollment = await getStudentEnrollment(userId);
    const cohort = enrollment ? await getCohortById(enrollment.cohort_id) : null;
    const allLessons = await getPublishedLessons();
    const progress = await getStudentProgress(userId);
    const attendanceRate = cohort ? await getStudentAttendanceRate(userId, cohort.id) : 0;
    const assignments = cohort ? await getAssignmentsByCohort(cohort.id) : [];
    const upcomingAssignments = assignments.filter(
      (a) => a.due_date && new Date(a.due_date) > /* @__PURE__ */ new Date()
    ).slice(0, 5);
    const recentFeedback = await query(`
      SELECT f.*, u.full_name as from_user_name
      FROM feedback f
      JOIN users u ON f.from_user_id = u.id
      WHERE f.to_user_id = $1
      ORDER BY f.created_at DESC
      LIMIT 5
    `, [userId]);
    const dashboardData = {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        full_name: user.full_name,
        student_id: user.student_id,
        profile_picture: user.profile_picture,
        company: user.company,
        department: user.department,
        job_title: user.job_title,
        work_experience_years: user.work_experience_years,
        created_at: user.created_at,
        last_login: user.last_login,
        is_active: user.is_active,
        password_hash: ""
      },
      cohort,
      totalLessons: allLessons.length,
      completedLessons: progress.completed,
      attendanceRate,
      upcomingAssignments,
      recentFeedback: recentFeedback || []
    };
    return c.json({
      success: true,
      data: dashboardData
    });
  } catch (error) {
    console.error("Student dashboard error:", error);
    return c.json({
      success: false,
      error: "Failed to load student dashboard"
    }, 500);
  }
});
dashboard.get("/professor/:userId", async (c) => {
  try {
    const userId = parseInt(c.req.param("userId"));
    const user = await getUserById(userId);
    if (!user || user.role !== "professor" && user.role !== "admin") {
      return c.json({
        success: false,
        error: "Professor not found"
      }, 404);
    }
    const cohorts = await getActiveCohorts();
    const activeCohort = cohorts[0] || null;
    const stats = activeCohort ? await getCohortStats(activeCohort.id) : { totalStudents: 0, averageAttendance: 0 };
    const allLessons = await getPublishedLessons();
    const pendingSubmissions = activeCohort ? await queryOne(`
      SELECT COUNT(*)::text as count
      FROM submissions s
      JOIN assignments a ON s.assignment_id = a.id
      WHERE a.cohort_id = $1 AND s.status = 'submitted' AND s.grade IS NULL
    `, [activeCohort.id]) : null;
    const recentActivity = activeCohort ? await query(`
      SELECT 
        'submission' as type,
        s.id,
        s.submitted_at as timestamp,
        u.full_name as student_name,
        a.title as title
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      JOIN assignments a ON s.assignment_id = a.id
      WHERE a.cohort_id = $1
      ORDER BY s.submitted_at DESC
      LIMIT 10
    `, [activeCohort.id]) : null;
    const dashboardData = {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        full_name: user.full_name,
        student_id: user.student_id,
        profile_picture: user.profile_picture,
        company: user.company,
        department: user.department,
        job_title: user.job_title,
        work_experience_years: user.work_experience_years,
        created_at: user.created_at,
        last_login: user.last_login,
        is_active: user.is_active,
        password_hash: ""
      },
      activeCohort,
      totalStudents: stats.totalStudents,
      averageAttendance: stats.averageAttendance,
      lessonsCompleted: 0,
      totalLessons: allLessons.length,
      pendingSubmissions: parseInt((pendingSubmissions == null ? void 0 : pendingSubmissions.count) || "0"),
      recentActivity: recentActivity || []
    };
    return c.json({
      success: true,
      data: dashboardData
    });
  } catch (error) {
    console.error("Professor dashboard error:", error);
    return c.json({
      success: false,
      error: "Failed to load professor dashboard"
    }, 500);
  }
});
const admin = new Hono();
admin.use("/*", requireAuth);
admin.use("/*", requireProfessor);
admin.get("/lessons", async (c) => {
  try {
    const lessons2 = await query(
      "SELECT * FROM lessons ORDER BY order_index, lesson_number"
    );
    return c.json({
      success: true,
      data: { lessons: lessons2 || [] }
    });
  } catch (error) {
    console.error("Get lessons error:", error);
    return c.json({ success: false, error: "Failed to fetch lessons" }, 500);
  }
});
admin.post("/lessons", async (c) => {
  try {
    const { lesson_number, title, description, content_html, announcement_html, module, order_index, is_published } = await c.req.json();
    if (!lesson_number || !title) {
      return c.json({ success: false, error: "Lesson number and title are required" }, 400);
    }
    const result = await execute(`
      INSERT INTO lessons (lesson_number, title, description, content_html, announcement_html, module, order_index, is_published)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `, [lesson_number, title, description || null, content_html || null, announcement_html || null, module || null, order_index || null, is_published ? true : false]);
    return c.json({
      success: true,
      data: { id: result.insertedId },
      message: "Lesson created successfully"
    });
  } catch (error) {
    console.error("Create lesson error:", error);
    return c.json({ success: false, error: "Failed to create lesson" }, 500);
  }
});
admin.put("/lessons/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const { lesson_number, title, description, content_html, announcement_html, module, order_index, is_published } = await c.req.json();
    await execute(`
      UPDATE lessons 
      SET lesson_number = $1, title = $2, description = $3, content_html = $4, 
          announcement_html = $5, module = $6, order_index = $7, is_published = $8, updated_at = NOW()
      WHERE id = $9
    `, [lesson_number, title, description, content_html, announcement_html || null, module, order_index, is_published ? true : false, id]);
    return c.json({
      success: true,
      message: "Lesson updated successfully"
    });
  } catch (error) {
    console.error("Update lesson error:", error);
    return c.json({ success: false, error: "Failed to update lesson" }, 500);
  }
});
admin.delete("/lessons/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    await execute("DELETE FROM lessons WHERE id = $1", [id]);
    return c.json({
      success: true,
      message: "Lesson deleted successfully"
    });
  } catch (error) {
    console.error("Delete lesson error:", error);
    return c.json({ success: false, error: "Failed to delete lesson" }, 500);
  }
});
admin.get("/assignments", async (c) => {
  try {
    const assignments = await query(`
      SELECT a.*, l.title as lesson_title, c.name as cohort_name
      FROM assignments a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN cohorts c ON a.cohort_id = c.id
      ORDER BY a.created_at DESC
    `);
    return c.json({
      success: true,
      data: { assignments: assignments || [] }
    });
  } catch (error) {
    console.error("Get assignments error:", error);
    return c.json({ success: false, error: "Failed to fetch assignments" }, 500);
  }
});
admin.post("/assignments", async (c) => {
  try {
    const { cohort_id, lesson_id, title, description, type, due_date, total_points } = await c.req.json();
    const user = c.get("user");
    if (!cohort_id || !title || !type) {
      return c.json({ success: false, error: "Cohort, title, and type are required" }, 400);
    }
    const result = await execute(`
      INSERT INTO assignments (cohort_id, lesson_id, title, description, type, due_date, total_points, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `, [cohort_id, lesson_id || null, title, description || null, type, due_date || null, total_points || 100, user.userId]);
    return c.json({
      success: true,
      data: { id: result.insertedId },
      message: "Assignment created successfully"
    });
  } catch (error) {
    console.error("Create assignment error:", error);
    return c.json({ success: false, error: "Failed to create assignment" }, 500);
  }
});
admin.put("/assignments/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const { cohort_id, lesson_id, title, description, type, due_date, total_points } = await c.req.json();
    await execute(`
      UPDATE assignments 
      SET cohort_id = $1, lesson_id = $2, title = $3, description = $4, type = $5, 
          due_date = $6, total_points = $7, updated_at = NOW()
      WHERE id = $8
    `, [cohort_id, lesson_id, title, description, type, due_date, total_points, id]);
    return c.json({
      success: true,
      message: "Assignment updated successfully"
    });
  } catch (error) {
    console.error("Update assignment error:", error);
    return c.json({ success: false, error: "Failed to update assignment" }, 500);
  }
});
admin.delete("/assignments/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    await execute("DELETE FROM assignments WHERE id = $1", [id]);
    return c.json({
      success: true,
      message: "Assignment deleted successfully"
    });
  } catch (error) {
    console.error("Delete assignment error:", error);
    return c.json({ success: false, error: "Failed to delete assignment" }, 500);
  }
});
admin.get("/students", async (c) => {
  try {
    const students = await query(`
      SELECT 
        u.id, u.email, u.role, u.full_name, u.student_id, u.profile_picture,
        u.company, u.department, u.job_title, u.work_experience_years, u.notes,
        u.created_at, u.last_login, u.is_active,
        e.cohort_id,
        e.status as enrollment_status,
        c.name as cohort_name,
        c.year as cohort_year
      FROM users u
      LEFT JOIN enrollments e ON u.id = e.student_id AND e.status = 'active'
      LEFT JOIN cohorts c ON e.cohort_id = c.id
      WHERE u.role = 'student'
      ORDER BY u.full_name
    `);
    return c.json({
      success: true,
      data: { students: students || [] }
    });
  } catch (error) {
    console.error("Get students error:", error);
    return c.json({ success: false, error: "Failed to fetch students" }, 500);
  }
});
admin.post("/students/bulk-import", async (c) => {
  try {
    const { students } = await c.req.json();
    if (!Array.isArray(students) || students.length === 0) {
      return c.json({ success: false, error: "students array is required and must not be empty" }, 400);
    }
    const defaultPassword = "CityU2025!";
    const encoder = new TextEncoder();
    const data = encoder.encode(defaultPassword + "default-salt");
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
    const passwordHash = `default-salt:${hashHex}`;
    let created = 0;
    let skipped = 0;
    const errors = [];
    const skippedEmails = [];
    for (const s of students) {
      try {
        if (!s.email || !s.full_name) {
          errors.push(`Missing email or full_name for entry: ${JSON.stringify(s)}`);
          continue;
        }
        const existing = await queryOne("SELECT id FROM users WHERE email = $1", [s.email]);
        if (existing) {
          skipped++;
          skippedEmails.push(s.email);
          continue;
        }
        const userResult = await execute(`
          INSERT INTO users (email, password_hash, role, full_name, student_id, company, department, job_title, work_experience_years)
          VALUES ($1, $2, 'student', $3, $4, $5, $6, $7, $8)
        `, [
          s.email,
          passwordHash,
          s.full_name,
          s.student_id || null,
          s.company || null,
          s.department || null,
          s.job_title || null,
          s.work_experience_years != null ? s.work_experience_years : null
        ]);
        const userId = userResult.insertedId;
        if (s.cohort_id) {
          await execute(`
            INSERT INTO enrollments (student_id, cohort_id, status)
            VALUES ($1, $2, 'active')
          `, [userId, s.cohort_id]);
        }
        created++;
      } catch (err) {
        errors.push(`Error importing ${s.email}: ${err.message}`);
      }
    }
    return c.json({
      success: true,
      data: { created, skipped, skippedEmails, errors },
      message: `Import complete: ${created} created, ${skipped} skipped, ${errors.length} errors`
    });
  } catch (error) {
    console.error("Bulk import error:", error);
    return c.json({ success: false, error: "Failed to bulk import students" }, 500);
  }
});
admin.post("/students", async (c) => {
  try {
    const { email: email2, full_name, student_id, cohort_id, password, company, department, job_title, work_experience_years, notes } = await c.req.json();
    if (!email2 || !full_name) {
      return c.json({ success: false, error: "Email and full name are required" }, 400);
    }
    const existing = await queryOne("SELECT id FROM users WHERE email = $1", [email2]);
    if (existing) {
      return c.json({ success: false, error: "Email already exists" }, 409);
    }
    const defaultPassword = password || "changeme123";
    const encoder = new TextEncoder();
    const data = encoder.encode(defaultPassword + "default-salt");
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
    const passwordHash = `default-salt:${hashHex}`;
    const userResult = await execute(`
      INSERT INTO users (email, password_hash, role, full_name, student_id, company, department, job_title, work_experience_years, notes)
      VALUES ($1, $2, 'student', $3, $4, $5, $6, $7, $8, $9)
    `, [email2, passwordHash, full_name, student_id || null, company || null, department || null, job_title || null, work_experience_years != null ? work_experience_years : null, notes || null]);
    const userId = userResult.insertedId;
    if (cohort_id) {
      await execute(`
        INSERT INTO enrollments (student_id, cohort_id, status)
        VALUES ($1, $2, 'active')
      `, [userId, cohort_id]);
    }
    return c.json({
      success: true,
      data: { id: userId },
      message: `Student added successfully. Default password: ${defaultPassword}`
    });
  } catch (error) {
    console.error("Add student error:", error);
    return c.json({ success: false, error: "Failed to add student" }, 500);
  }
});
admin.put("/students/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const { full_name, student_id, email: email2, is_active, company, department, job_title, work_experience_years, notes } = await c.req.json();
    await execute(`
      UPDATE users 
      SET full_name = $1, student_id = $2, email = $3, is_active = $4,
          company = $5, department = $6, job_title = $7, work_experience_years = $8, notes = $9
      WHERE id = $10 AND role = 'student'
    `, [full_name, student_id, email2, is_active ? true : false, company || null, department || null, job_title || null, work_experience_years != null ? work_experience_years : null, notes || null, id]);
    return c.json({
      success: true,
      message: "Student updated successfully"
    });
  } catch (error) {
    console.error("Update student error:", error);
    return c.json({ success: false, error: "Failed to update student" }, 500);
  }
});
admin.post("/students/:id/photo", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.parseBody();
    const file = body["photo"];
    if (!file || typeof file === "string") {
      return c.json({ success: false, error: "No photo file provided" }, 400);
    }
    const mime = file.type;
    if (!mime.startsWith("image/")) {
      return c.json({ success: false, error: "File must be an image" }, 400);
    }
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    if (buffer.length > 5 * 1024 * 1024) {
      return c.json({ success: false, error: "Photo must be under 5MB" }, 400);
    }
    await execute(
      "UPDATE users SET photo_data = $1, photo_mime = $2 WHERE id = $3",
      [buffer, mime, id]
    );
    return c.json({ success: true, message: "Photo uploaded successfully" });
  } catch (error) {
    console.error("Photo upload error:", error);
    return c.json({ success: false, error: error.message || "Failed to upload photo" }, 500);
  }
});
admin.delete("/students/:id/photo", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    await execute("UPDATE users SET photo_data = NULL, photo_mime = NULL WHERE id = $1", [id]);
    return c.json({ success: true, message: "Photo removed" });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
admin.delete("/students/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    await execute("UPDATE users SET is_active = false WHERE id = $1 AND role = $2", [id, "student"]);
    await execute("UPDATE enrollments SET status = $1 WHERE student_id = $2", ["withdrawn", id]);
    return c.json({
      success: true,
      message: "Student deactivated successfully"
    });
  } catch (error) {
    console.error("Delete student error:", error);
    return c.json({ success: false, error: "Failed to deactivate student" }, 500);
  }
});
admin.post("/students/:id/enroll", async (c) => {
  try {
    const studentId = parseInt(c.req.param("id"));
    const { cohort_id } = await c.req.json();
    if (!cohort_id) {
      return c.json({ success: false, error: "Cohort ID is required" }, 400);
    }
    const existing = await queryOne(
      "SELECT id FROM enrollments WHERE student_id = $1 AND cohort_id = $2",
      [studentId, cohort_id]
    );
    if (existing) {
      await execute(
        "UPDATE enrollments SET status = $1 WHERE student_id = $2 AND cohort_id = $3",
        ["active", studentId, cohort_id]
      );
    } else {
      await execute(
        "INSERT INTO enrollments (student_id, cohort_id, status) VALUES ($1, $2, $3)",
        [studentId, cohort_id, "active"]
      );
    }
    return c.json({
      success: true,
      message: "Student enrolled successfully"
    });
  } catch (error) {
    console.error("Enroll student error:", error);
    return c.json({ success: false, error: "Failed to enroll student" }, 500);
  }
});
admin.get("/cohorts", async (c) => {
  try {
    const cohorts = await query(`
      SELECT 
        c.*,
        COUNT(DISTINCT e.student_id)::int as student_count
      FROM cohorts c
      LEFT JOIN enrollments e ON c.id = e.cohort_id AND e.status = 'active'
      GROUP BY c.id
      ORDER BY c.year DESC
    `);
    return c.json({
      success: true,
      data: { cohorts: cohorts || [] }
    });
  } catch (error) {
    console.error("Get cohorts error:", error);
    return c.json({ success: false, error: "Failed to fetch cohorts" }, 500);
  }
});
admin.post("/cohorts", async (c) => {
  try {
    const { name, year, start_date, end_date, is_active } = await c.req.json();
    if (!name || !year) {
      return c.json({ success: false, error: "Name and year are required" }, 400);
    }
    const result = await execute(`
      INSERT INTO cohorts (name, year, start_date, end_date, is_active)
      VALUES ($1, $2, $3, $4, $5)
    `, [name, year, start_date || null, end_date || null, is_active ? true : false]);
    return c.json({
      success: true,
      data: { id: result.insertedId },
      message: "Cohort created successfully"
    });
  } catch (error) {
    console.error("Create cohort error:", error);
    return c.json({ success: false, error: "Failed to create cohort" }, 500);
  }
});
admin.put("/cohorts/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const { name, year, start_date, end_date, is_active } = await c.req.json();
    await execute(`
      UPDATE cohorts 
      SET name = $1, year = $2, start_date = $3, end_date = $4, is_active = $5
      WHERE id = $6
    `, [name, year, start_date, end_date, is_active ? true : false, id]);
    return c.json({
      success: true,
      message: "Cohort updated successfully"
    });
  } catch (error) {
    console.error("Update cohort error:", error);
    return c.json({ success: false, error: "Failed to update cohort" }, 500);
  }
});
admin.get("/assignments/:id/submissions", async (c) => {
  try {
    const assignmentId = parseInt(c.req.param("id"));
    const submissions = await query(`
      SELECT s.*,
             u.student_id as student_code, u.full_name as student_name, u.email,
             grader.full_name as graded_by_name
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      LEFT JOIN users grader ON s.graded_by = grader.id
      WHERE s.assignment_id = $1
      ORDER BY s.submitted_at DESC
    `, [assignmentId]);
    for (const submission of submissions) {
      const files2 = await query(`
        SELECT * FROM submission_files WHERE submission_id = $1
      `, [submission.id]);
      submission.files = files2;
    }
    return c.json({
      success: true,
      data: { submissions: submissions || [] }
    });
  } catch (error) {
    console.error("Get submissions error:", error);
    return c.json({ success: false, error: "Failed to fetch submissions" }, 500);
  }
});
admin.put("/submissions/:id/grade", async (c) => {
  try {
    const submissionId = parseInt(c.req.param("id"));
    const user = c.get("user");
    const { grade, feedback, professor_comments, status } = await c.req.json();
    await execute(`
      UPDATE submissions 
      SET final_grade = $1, feedback = $2, professor_comments = $3, 
          status = $4, graded_by = $5, graded_at = NOW()
      WHERE id = $6
    `, [
      grade !== void 0 ? grade : null,
      feedback || null,
      professor_comments || null,
      status || "graded",
      user.userId,
      submissionId
    ]);
    return c.json({
      success: true,
      message: "Submission graded successfully"
    });
  } catch (error) {
    console.error("Grade submission error:", error);
    return c.json({ success: false, error: "Failed to grade submission" }, 500);
  }
});
admin.get("/grades/export", async (c) => {
  try {
    const cohortId = c.req.query("cohort_id");
    if (!cohortId) {
      return c.json({ success: false, error: "cohort_id is required" }, 400);
    }
    const rows = await query(`
      SELECT 
        u.student_id,
        u.full_name,
        u.email,
        a.title as assignment_title,
        a.type as assignment_type,
        a.total_points,
        s.status as submission_status,
        s.submitted_at,
        s.ai_grade,
        s.final_grade,
        s.grade,
        s.feedback,
        s.professor_comments,
        s.graded_at,
        grader.full_name as graded_by_name
      FROM users u
      INNER JOIN enrollments e ON u.id = e.student_id
      CROSS JOIN assignments a
      LEFT JOIN submissions s ON s.assignment_id = a.id AND s.student_id = u.id
      LEFT JOIN users grader ON s.graded_by = grader.id
      WHERE e.cohort_id = $1 AND e.status = 'active' AND a.cohort_id = $1 AND u.role = 'student'
      ORDER BY u.full_name, a.title
    `, [parseInt(cohortId)]);
    const headers = ["Student ID", "Full Name", "Email", "Assignment", "Type", "Total Points", "Status", "Submitted At", "AI Grade", "Final Grade", "Grade", "Feedback", "Professor Comments", "Graded At", "Graded By"];
    const csvLines = [headers.join(",")];
    for (const row of rows) {
      const r = row;
      const esc = (v) => v == null || v === "" ? "" : `"${String(v).replace(/"/g, '""')}"`;
      const line = [
        esc(r.student_id),
        esc(r.full_name),
        esc(r.email),
        esc(r.assignment_title),
        esc(r.assignment_type),
        r.total_points || "",
        r.submission_status || "not_submitted",
        r.submitted_at || "",
        r.ai_grade !== null && r.ai_grade !== void 0 ? r.ai_grade : "",
        r.final_grade !== null && r.final_grade !== void 0 ? r.final_grade : "",
        r.grade !== null && r.grade !== void 0 ? r.grade : "",
        esc(r.feedback),
        esc(r.professor_comments),
        r.graded_at || "",
        esc(r.graded_by_name)
      ].join(",");
      csvLines.push(line);
    }
    const csv = csvLines.join("\n");
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="grades_export_cohort_${cohortId}.csv"`
      }
    });
  } catch (error) {
    console.error("Export grades error:", error);
    return c.json({ success: false, error: "Failed to export grades" }, 500);
  }
});
admin.get("/attendance/export", async (c) => {
  try {
    const cohortId = c.req.query("cohort_id");
    if (!cohortId) {
      return c.json({ success: false, error: "cohort_id is required" }, 400);
    }
    const rows = await query(`
      SELECT 
        u.student_id,
        u.full_name,
        u.email,
        l.lesson_number,
        l.title as lesson_title,
        a.attendance_date,
        a.status,
        a.check_in_time,
        a.notes
      FROM attendance a
      LEFT JOIN users u ON a.student_id = u.id
      LEFT JOIN lessons l ON a.lesson_id = l.id
      WHERE a.cohort_id = $1
      ORDER BY u.full_name, l.lesson_number, a.attendance_date
    `, [parseInt(cohortId)]);
    const headers = ["Student ID", "Full Name", "Email", "Lesson Number", "Lesson Title", "Date", "Status", "Check-in Time", "Notes"];
    const csvLines = [headers.join(",")];
    for (const row of rows) {
      const r = row;
      const line = [
        r.student_id || "",
        `"${(r.full_name || "").replace(/"/g, '""')}"`,
        r.email || "",
        r.lesson_number || "",
        `"${(r.lesson_title || "").replace(/"/g, '""')}"`,
        r.attendance_date || "",
        r.status || "",
        r.check_in_time || "",
        `"${(r.notes || "").replace(/"/g, '""')}"`
      ].join(",");
      csvLines.push(line);
    }
    const csv = csvLines.join("\n");
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="attendance_export_cohort_${cohortId}.csv"`
      }
    });
  } catch (error) {
    console.error("Export attendance error:", error);
    return c.json({ success: false, error: "Failed to export attendance" }, 500);
  }
});
const files = new Hono();
files.use("/*", requireAuth);
files.use("/*", requireProfessor);
files.post("/upload", async (c) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get("file");
    const lessonId = formData.get("lesson_id");
    const isDownloadable = formData.get("is_downloadable") === "true";
    if (!file) {
      return c.json({ success: false, error: "No file provided" }, 400);
    }
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const result = await execute(`
      INSERT INTO lesson_materials (lesson_id, file_name, file_type, file_size, is_downloadable, file_data)
      VALUES ($1, $2, $3, $4, $5, $6)
    `, [
      lessonId ? parseInt(lessonId) : null,
      file.name,
      file.type,
      fileBuffer.length,
      isDownloadable ? true : false,
      fileBuffer
    ]);
    return c.json({
      success: true,
      data: {
        id: result.insertedId,
        file_name: file.name,
        file_size: fileBuffer.length
      },
      message: "File uploaded successfully"
    });
  } catch (error) {
    console.error("Upload error:", error);
    return c.json({ success: false, error: "Failed to upload file" }, 500);
  }
});
files.get("/lesson/:lessonId", async (c) => {
  try {
    const lessonId = parseInt(c.req.param("lessonId"));
    const result = await query(
      "SELECT id, lesson_id, file_name, file_type, file_size, r2_key, local_path, is_downloadable, uploaded_at FROM lesson_materials WHERE lesson_id = $1 ORDER BY uploaded_at DESC",
      [lessonId]
    );
    return c.json({
      success: true,
      data: { files: result || [] }
    });
  } catch (error) {
    console.error("Get files error:", error);
    return c.json({ success: false, error: "Failed to fetch files" }, 500);
  }
});
files.get("/all", async (c) => {
  try {
    const result = await query(`
      SELECT lm.id, lm.lesson_id, lm.file_name, lm.file_type, lm.file_size, lm.r2_key, lm.local_path, lm.is_downloadable, lm.uploaded_at, l.title as lesson_title, l.lesson_number
      FROM lesson_materials lm
      LEFT JOIN lessons l ON lm.lesson_id = l.id
      ORDER BY lm.uploaded_at DESC
    `);
    return c.json({
      success: true,
      data: { files: result || [] }
    });
  } catch (error) {
    console.error("Get all files error:", error);
    return c.json({ success: false, error: "Failed to fetch files" }, 500);
  }
});
files.delete("/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const file = await queryOne(
      "SELECT * FROM lesson_materials WHERE id = $1",
      [id]
    );
    if (!file) {
      return c.json({ success: false, error: "File not found" }, 404);
    }
    await execute("DELETE FROM lesson_materials WHERE id = $1", [id]);
    return c.json({
      success: true,
      message: "File deleted successfully"
    });
  } catch (error) {
    console.error("Delete file error:", error);
    return c.json({ success: false, error: "Failed to delete file" }, 500);
  }
});
files.put("/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const { is_downloadable, file_name } = body;
    if (file_name !== void 0) {
      await execute(`
        UPDATE lesson_materials 
        SET is_downloadable = $1, file_name = $2
        WHERE id = $3
      `, [is_downloadable ? true : false, file_name, id]);
    } else {
      await execute(`
        UPDATE lesson_materials 
        SET is_downloadable = $1
        WHERE id = $2
      `, [is_downloadable ? true : false, id]);
    }
    return c.json({
      success: true,
      message: "File updated successfully"
    });
  } catch (error) {
    console.error("Update file error:", error);
    return c.json({ success: false, error: "Failed to update file" }, 500);
  }
});
const MIME_TO_EXT = {
  "application/pdf": ".pdf",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": ".pptx",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "application/vnd.ms-powerpoint": ".ppt",
  "application/vnd.ms-excel": ".xls",
  "application/msword": ".doc",
  "text/markdown": ".md",
  "text/plain": ".txt",
  "text/csv": ".csv",
  "application/zip": ".zip",
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "application/json": ".json",
  "text/yaml": ".yaml",
  "application/x-yaml": ".yaml"
};
function ensureExtension(fileName, mimeType) {
  const lastDot = fileName.lastIndexOf(".");
  if (lastDot > 0 && lastDot > fileName.length - 6) {
    return fileName;
  }
  const ext = MIME_TO_EXT[mimeType];
  return ext ? `${fileName}${ext}` : fileName;
}
const download = new Hono();
download.get("/download/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const file = await queryOne(
      "SELECT id, file_name, file_type, file_size, is_downloadable, file_data FROM lesson_materials WHERE id = $1",
      [id]
    );
    if (!file) {
      return c.json({ success: false, error: "File not found" }, 404);
    }
    if (!file.is_downloadable) {
      return c.json({ success: false, error: "This file is not available for download yet" }, 403);
    }
    if (!file.file_data) {
      return c.json({ success: false, error: "File data not available" }, 404);
    }
    const fileName = ensureExtension(file.file_name || "download", file.file_type || "");
    return new Response(file.file_data, {
      headers: {
        "Content-Type": file.file_type || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Content-Length": String(file.file_data.length)
      }
    });
  } catch (error) {
    console.error("Download error:", error);
    return c.json({ success: false, error: "Failed to download file" }, 500);
  }
});
download.get("/view/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const file = await queryOne(
      "SELECT id, file_name, file_type, file_data FROM lesson_materials WHERE id = $1",
      [id]
    );
    if (!file) {
      return c.json({ success: false, error: "File not found" }, 404);
    }
    if (!file.file_data) {
      return c.json({ success: false, error: "File data not available" }, 404);
    }
    return new Response(file.file_data, {
      headers: {
        "Content-Type": file.file_type || "application/octet-stream",
        "Content-Disposition": `inline; filename="${ensureExtension(file.file_name || "file", file.file_type || "")}"`,
        "Content-Length": String(file.file_data.length)
      }
    });
  } catch (error) {
    console.error("View error:", error);
    return c.json({ success: false, error: "Failed to view file" }, 500);
  }
});
download.get("/lesson/:lessonId", async (c) => {
  try {
    const lessonId = parseInt(c.req.param("lessonId"));
    const result = await query(`
      SELECT id, lesson_id, file_name, file_type, file_size, is_downloadable, uploaded_at
      FROM lesson_materials 
      WHERE lesson_id = $1 AND is_downloadable = true
      ORDER BY uploaded_at DESC
    `, [lessonId]);
    return c.json({
      success: true,
      data: { files: result || [] }
    });
  } catch (error) {
    console.error("Get lesson files error:", error);
    return c.json({ success: false, error: "Failed to fetch files" }, 500);
  }
});
const app$2 = new Hono();
app$2.post("/checkin", requireAuth, async (c) => {
  try {
    const { sessionCode, code } = await c.req.json();
    const actualCode = sessionCode || code;
    const user = c.get("user");
    if (user.role !== "student") {
      return c.json({ success: false, error: "Only students can check in" }, 403);
    }
    if (!actualCode) {
      return c.json({ success: false, error: "Session code is required" }, 400);
    }
    const enrollment = await queryOne(`
      SELECT cohort_id FROM enrollments 
      WHERE student_id = $1 AND status = 'active'
      LIMIT 1
    `, [user.userId]);
    if (!enrollment) {
      return c.json({ success: false, error: "You are not enrolled in any cohort" }, 400);
    }
    const session = await queryOne(`
      SELECT * FROM attendance_sessions 
      WHERE session_code = $1 AND expires_at > NOW()
    `, [actualCode]);
    if (!session) {
      return c.json({ success: false, error: "Invalid or expired session code" }, 400);
    }
    const attendanceDate = session.session_date;
    const existing = await queryOne(`
      SELECT id FROM attendance 
      WHERE student_id = $1 AND attendance_date = $2 AND cohort_id = $3
    `, [user.userId, attendanceDate, enrollment.cohort_id]);
    if (existing) {
      return c.json({ success: false, error: "You have already checked in for this date" }, 400);
    }
    const result = await execute(`
      INSERT INTO attendance (student_id, cohort_id, lesson_id, attendance_date, status, check_in_time)
      VALUES ($1, $2, $3, $4, 'present', NOW())
    `, [user.userId, enrollment.cohort_id, session.lesson_id || null, attendanceDate]);
    return c.json({
      success: true,
      message: "Check-in successful!",
      data: { attendanceId: result.insertedId }
    });
  } catch (error) {
    return c.json({ success: false, error: error.message || "Check-in failed" }, 500);
  }
});
app$2.get("/student/:studentId", requireAuth, async (c) => {
  try {
    const studentId = parseInt(c.req.param("studentId"));
    const user = c.get("user");
    if (user.role === "student" && user.userId !== studentId) {
      return c.json({ success: false, error: "Access denied" }, 403);
    }
    const records = await query(`
      SELECT 
        a.*,
        l.title as lesson_title,
        l.lesson_number,
        c.name as cohort_name
      FROM attendance a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN cohorts c ON a.cohort_id = c.id
      WHERE a.student_id = $1
      ORDER BY a.attendance_date DESC
    `, [studentId]);
    return c.json({ success: true, data: records });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
app$2.post("/session", requireAuth, requireProfessor, async (c) => {
  try {
    const { lessonId, duration, sessionDate, cohortId } = await c.req.json();
    const user = c.get("user");
    const sessionCode = Math.floor(1e5 + Math.random() * 9e5).toString();
    const durationMinutes = duration || 30;
    const dateToUse = sessionDate || (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
    const expiresAt = new Date(Date.now() + durationMinutes * 60 * 1e3);
    const result = await execute(`
      INSERT INTO attendance_sessions (lesson_id, session_code, session_date, cohort_id, created_by, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6)
    `, [lessonId || null, sessionCode, dateToUse, cohortId || null, user.userId, expiresAt.toISOString()]);
    return c.json({
      success: true,
      data: {
        sessionId: result.insertedId,
        sessionCode,
        sessionDate: dateToUse,
        expiresIn: durationMinutes
      }
    });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
app$2.get("/sessions", requireAuth, requireProfessor, async (c) => {
  try {
    const sessions = await query(`
      SELECT 
        s.*,
        l.title as lesson_title,
        l.lesson_number,
        u.full_name as created_by_name
      FROM attendance_sessions s
      LEFT JOIN lessons l ON s.lesson_id = l.id
      LEFT JOIN users u ON s.created_by = u.id
      WHERE s.expires_at > NOW()
      ORDER BY s.created_at DESC
    `);
    return c.json({ success: true, data: sessions });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
app$2.post("/record", requireAuth, requireProfessor, async (c) => {
  try {
    const { studentId, lessonId, cohortId, status, notes, attendanceDate } = await c.req.json();
    const user = c.get("user");
    const dateToUse = attendanceDate || (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
    const existing = await queryOne(`
      SELECT id FROM attendance 
      WHERE student_id = $1 AND attendance_date = $2 AND cohort_id = $3
    `, [studentId, dateToUse, cohortId]);
    if (existing) {
      await execute(`
        UPDATE attendance 
        SET status = $1, notes = $2, recorded_by = $3, lesson_id = $4
        WHERE id = $5
      `, [status, notes || null, user.userId, lessonId || null, existing.id]);
      return c.json({
        success: true,
        message: "Attendance updated",
        data: { attendanceId: existing.id }
      });
    }
    const result = await execute(`
      INSERT INTO attendance (student_id, cohort_id, lesson_id, attendance_date, status, notes, recorded_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `, [studentId, cohortId, lessonId || null, dateToUse, status, notes || null, user.userId]);
    return c.json({
      success: true,
      message: "Attendance recorded",
      data: { attendanceId: result.insertedId }
    });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
app$2.post("/record-bulk", requireAuth, requireProfessor, async (c) => {
  try {
    const { lessonId, cohortId, attendanceRecords, attendanceDate } = await c.req.json();
    const user = c.get("user");
    const dateToUse = attendanceDate || (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
    const results = [];
    for (const record of attendanceRecords) {
      const existing = await queryOne(`
        SELECT id FROM attendance 
        WHERE student_id = $1 AND attendance_date = $2 AND cohort_id = $3
      `, [record.studentId, dateToUse, cohortId]);
      if (existing) {
        await execute(`
          UPDATE attendance 
          SET status = $1, notes = $2, recorded_by = $3, lesson_id = $4
          WHERE id = $5
        `, [record.status, record.notes || null, user.userId, lessonId || null, existing.id]);
        results.push({ studentId: record.studentId, attendanceId: existing.id, action: "updated" });
      } else {
        const result = await execute(`
          INSERT INTO attendance (student_id, cohort_id, lesson_id, attendance_date, status, notes, recorded_by)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
        `, [record.studentId, cohortId, lessonId || null, dateToUse, record.status, record.notes || null, user.userId]);
        results.push({ studentId: record.studentId, attendanceId: result.insertedId, action: "created" });
      }
    }
    return c.json({
      success: true,
      message: `${results.length} attendance records processed`,
      data: results
    });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
app$2.get("/dates/:cohortId", requireAuth, requireProfessor, async (c) => {
  try {
    const cohortId = parseInt(c.req.param("cohortId"));
    const dates = await query(`
      SELECT 
        a.attendance_date,
        COUNT(CASE WHEN a.status = 'present' THEN 1 END)::int as present_count,
        COUNT(CASE WHEN a.status = 'absent' THEN 1 END)::int as absent_count,
        COUNT(CASE WHEN a.status = 'late' THEN 1 END)::int as late_count,
        COUNT(*)::int as total_count
      FROM attendance a
      INNER JOIN users u ON a.student_id = u.id
      WHERE a.cohort_id = $1 AND u.is_active = true
      GROUP BY a.attendance_date
      ORDER BY a.attendance_date DESC
    `, [cohortId]);
    return c.json({ success: true, data: dates });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
app$2.get("/date/:cohortId/:date", requireAuth, requireProfessor, async (c) => {
  try {
    const cohortId = parseInt(c.req.param("cohortId"));
    const date = c.req.param("date");
    const records = await query(`
      SELECT 
        a.*,
        u.full_name,
        u.student_id as student_code,
        u.email,
        l.title as lesson_title,
        l.lesson_number
      FROM attendance a
      LEFT JOIN users u ON a.student_id = u.id
      LEFT JOIN lessons l ON a.lesson_id = l.id
      WHERE a.cohort_id = $1 AND a.attendance_date = $2
      ORDER BY u.full_name
    `, [cohortId, date]);
    return c.json({ success: true, data: records });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
app$2.get("/lesson/:lessonId", requireAuth, requireProfessor, async (c) => {
  try {
    const lessonId = parseInt(c.req.param("lessonId"));
    const cohortId = c.req.query("cohortId");
    let sql = `
      SELECT 
        a.*,
        u.full_name,
        u.student_id,
        u.email
      FROM attendance a
      LEFT JOIN users u ON a.student_id = u.id
      WHERE a.lesson_id = $1
    `;
    const params = [lessonId];
    if (cohortId) {
      sql += ` AND a.cohort_id = $2`;
      params.push(parseInt(cohortId));
    }
    sql += ` ORDER BY u.full_name`;
    const records = await query(sql, params);
    return c.json({ success: true, data: records });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
app$2.get("/cohort/:cohortId", requireAuth, requireProfessor, async (c) => {
  try {
    const cohortId = parseInt(c.req.param("cohortId"));
    const records = await query(`
      SELECT 
        a.*,
        u.full_name,
        u.student_id,
        u.email,
        l.title as lesson_title,
        l.lesson_number
      FROM attendance a
      LEFT JOIN users u ON a.student_id = u.id
      LEFT JOIN lessons l ON a.lesson_id = l.id
      WHERE a.cohort_id = $1
      ORDER BY a.attendance_date DESC, u.full_name
    `, [cohortId]);
    return c.json({ success: true, data: records });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
app$2.get("/summary/:cohortId", requireAuth, requireProfessor, async (c) => {
  try {
    const cohortId = parseInt(c.req.param("cohortId"));
    const totalDatesResult = await queryOne(`
      SELECT COUNT(DISTINCT attendance_date)::int as total_dates 
      FROM attendance WHERE cohort_id = $1
    `, [cohortId]);
    const totalDates = (totalDatesResult == null ? void 0 : totalDatesResult.total_dates) || 0;
    const summary = await query(`
      SELECT 
        u.id as user_id,
        u.full_name,
        u.student_id,
        u.email,
        COUNT(CASE WHEN a.status = 'present' THEN 1 END)::int as present_count,
        COUNT(CASE WHEN a.status = 'absent' THEN 1 END)::int as absent_count,
        COUNT(CASE WHEN a.status = 'late' THEN 1 END)::int as late_count,
        COUNT(CASE WHEN a.status = 'excused' THEN 1 END)::int as excused_count,
        COUNT(a.id)::int as total_records,
        ROUND(
          CAST(COUNT(CASE WHEN a.status IN ('present', 'late') THEN 1 END) AS NUMERIC) / 
          NULLIF(COUNT(a.id), 0) * 100, 
          2
        ) as attendance_rate
      FROM users u
      INNER JOIN enrollments e ON u.id = e.student_id
      LEFT JOIN attendance a ON u.id = a.student_id AND a.cohort_id = $1
      WHERE e.cohort_id = $1 AND e.status = 'active' AND u.role = 'student' AND u.is_active = true
      GROUP BY u.id, u.full_name, u.student_id, u.email
      ORDER BY u.full_name
    `, [cohortId]);
    return c.json({ success: true, data: summary, totalDates });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
app$2.put("/:id", requireAuth, requireProfessor, async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const { status, notes } = await c.req.json();
    const user = c.get("user");
    await execute(`
      UPDATE attendance 
      SET status = $1, notes = $2, recorded_by = $3
      WHERE id = $4
    `, [status, notes || null, user.userId, id]);
    return c.json({ success: true, message: "Attendance updated" });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
app$2.delete("/:id", requireAuth, requireProfessor, async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    await execute("DELETE FROM attendance WHERE id = $1", [id]);
    return c.json({ success: true, message: "Attendance record deleted" });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
app$2.get("/export/:cohortId", requireAuth, requireProfessor, async (c) => {
  try {
    const cohortId = parseInt(c.req.param("cohortId"));
    const data = await query(`
      SELECT 
        u.student_id,
        u.full_name,
        u.email,
        a.attendance_date,
        a.status,
        a.check_in_time,
        a.notes,
        l.lesson_number,
        l.title as lesson_title
      FROM attendance a
      LEFT JOIN users u ON a.student_id = u.id
      LEFT JOIN lessons l ON a.lesson_id = l.id
      WHERE a.cohort_id = $1
      ORDER BY a.attendance_date, u.full_name
    `, [cohortId]);
    return c.json({ success: true, data });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL
});
async function gradeSubmission(questions, answers, rubric) {
  var _a, _b;
  const maxScore = questions.reduce((sum, q) => sum + q.points, 0);
  const prompt = buildGradingPrompt(questions, answers, rubric);
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content: `You are an expert grader for a finance MBA course on "Applications of Advanced Derivatives and AI in Finance". 
Grade student submissions fairly and provide constructive feedback.
You must respond with valid JSON only, no markdown or additional text.`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 2048
    });
    const content = ((_b = (_a = response.choices[0]) == null ? void 0 : _a.message) == null ? void 0 : _b.content) || "{}";
    const parsed = JSON.parse(content);
    const results = parsed.results || [];
    const totalScore = results.reduce((sum, r) => sum + r.score, 0);
    return {
      totalScore,
      maxScore,
      percentage: maxScore > 0 ? Math.round(totalScore / maxScore * 100) : 0,
      results,
      overallFeedback: parsed.overallFeedback || "Grading complete."
    };
  } catch (error) {
    console.error("AI Grading error:", error);
    throw new Error("Failed to grade submission with AI");
  }
}
function buildGradingPrompt(questions, answers, rubric) {
  let prompt = `Grade the following student submission for a finance course assignment.

`;
  if (rubric) {
    prompt += `GRADING RUBRIC:
${rubric}

`;
  }
  prompt += `QUESTIONS AND ANSWERS:
`;
  for (const question of questions) {
    const answer = answers.find((a) => a.questionId === question.id);
    prompt += `
Question ${question.id} (${question.points} points):
`;
    prompt += `${question.text}
`;
    if (question.type === "multiple_choice" && question.options) {
      prompt += `Options: ${question.options.join(", ")}
`;
      if (question.correctAnswer) {
        prompt += `Correct Answer: ${question.correctAnswer}
`;
      }
    }
    if (question.sampleAnswer) {
      prompt += `Model/Sample Answer: ${question.sampleAnswer}
`;
    }
    if (question.guidance) {
      prompt += `Grading Guidance: ${question.guidance}
`;
    }
    prompt += `Student's Answer: ${(answer == null ? void 0 : answer.answer) || "(No answer provided)"}
`;
  }
  prompt += `
Respond with JSON in this exact format:
{
  "results": [
    {
      "questionId": 1,
      "score": <number between 0 and max points>,
      "maxScore": <max points for this question>,
      "feedback": "<specific feedback for this answer>"
    }
  ],
  "overallFeedback": "<general feedback on the submission>"
}`;
  return prompt;
}
const app$1 = new Hono();
app$1.get("/admin", requireAuth, requireProfessor, async (c) => {
  try {
    const cohortResult = await queryOne(`
      SELECT id FROM cohorts WHERE is_active = true LIMIT 1
    `);
    if (!cohortResult) {
      return c.json({ success: false, error: "No active cohort found" }, 400);
    }
    const assignments = await query(`
      SELECT a.*, 
             u.full_name as created_by_name,
             l.title as lesson_title,
             COUNT(DISTINCT s.id)::int as submission_count,
             COUNT(DISTINCT CASE WHEN s.status = 'graded' THEN s.id END)::int as graded_count
      FROM assignments a
      LEFT JOIN users u ON a.created_by = u.id
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN submissions s ON a.id = s.assignment_id
      WHERE a.cohort_id = $1
      GROUP BY a.id, u.full_name, l.title
      ORDER BY a.due_date DESC
    `, [cohortResult.id]);
    const mappedAssignments = assignments == null ? void 0 : assignments.map((a) => ({
      ...a,
      use_ai_grading: a.ai_grading_enabled,
      auto_grade: a.ai_grading_mode === "auto",
      ai_rubric: a.ai_grading_prompt
    }));
    return c.json({ success: true, data: mappedAssignments });
  } catch (error) {
    console.error("Get assignments error:", error);
    return c.json({ success: false, error: "Failed to fetch assignments" }, 500);
  }
});
app$1.get("/cohort/:cohortId", requireAuth, requireProfessor, async (c) => {
  try {
    const { cohortId } = c.req.param();
    const assignments = await query(`
      SELECT a.*, 
             u.full_name as created_by_name,
             l.title as lesson_title,
             COUNT(DISTINCT s.id)::int as submission_count,
             COUNT(DISTINCT CASE WHEN s.status = 'graded' THEN s.id END)::int as graded_count
      FROM assignments a
      LEFT JOIN users u ON a.created_by = u.id
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN submissions s ON a.id = s.assignment_id
      WHERE a.cohort_id = $1
      GROUP BY a.id, u.full_name, l.title
      ORDER BY a.due_date DESC
    `, [cohortId]);
    return c.json({ success: true, data: assignments });
  } catch (error) {
    console.error("Get assignments error:", error);
    return c.json({ success: false, error: "Failed to fetch assignments" }, 500);
  }
});
app$1.get("/rubric-templates", requireAuth, requireProfessor, async (c) => {
  try {
    const templates = await query(`
      SELECT rt.*, u.full_name as created_by_name
      FROM rubric_templates rt
      LEFT JOIN users u ON rt.created_by = u.id
      ORDER BY rt.is_default DESC, rt.name ASC
    `);
    return c.json({ success: true, data: templates });
  } catch (error) {
    console.error("Get rubric templates error:", error);
    return c.json({ success: false, error: "Failed to fetch rubric templates" }, 500);
  }
});
app$1.post("/rubric-templates", requireAuth, requireProfessor, async (c) => {
  try {
    const user = c.get("user");
    const data = await c.req.json();
    if (data.is_default) {
      await execute(`UPDATE rubric_templates SET is_default = false WHERE is_default = true`);
    }
    const result = await queryOne(`
      INSERT INTO rubric_templates (name, description, prompt_text, is_default, created_by)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id
    `, [data.name, data.description || null, data.prompt_text, data.is_default || false, user.userId]);
    return c.json({ success: true, data: { id: result == null ? void 0 : result.id } });
  } catch (error) {
    console.error("Create rubric template error:", error);
    return c.json({ success: false, error: "Failed to create rubric template" }, 500);
  }
});
app$1.put("/rubric-templates/:id", requireAuth, requireProfessor, async (c) => {
  try {
    const { id } = c.req.param();
    const data = await c.req.json();
    if (data.is_default) {
      await execute(`UPDATE rubric_templates SET is_default = false WHERE is_default = true`);
    }
    await execute(`
      UPDATE rubric_templates 
      SET name = $1, description = $2, prompt_text = $3, is_default = $4, updated_at = NOW()
      WHERE id = $5
    `, [data.name, data.description || null, data.prompt_text, data.is_default || false, id]);
    return c.json({ success: true });
  } catch (error) {
    console.error("Update rubric template error:", error);
    return c.json({ success: false, error: "Failed to update rubric template" }, 500);
  }
});
app$1.delete("/rubric-templates/:id", requireAuth, requireProfessor, async (c) => {
  try {
    const { id } = c.req.param();
    await execute(`DELETE FROM rubric_templates WHERE id = $1`, [id]);
    return c.json({ success: true });
  } catch (error) {
    console.error("Delete rubric template error:", error);
    return c.json({ success: false, error: "Failed to delete rubric template" }, 500);
  }
});
app$1.post("/", requireAuth, requireProfessor, async (c) => {
  try {
    const user = c.get("user");
    const data = await c.req.json();
    const cohortResult = await queryOne(`
      SELECT id FROM cohorts WHERE is_active = true LIMIT 1
    `);
    if (!cohortResult) {
      return c.json({ success: false, error: "No active cohort found" }, 400);
    }
    const result = await execute(`
      INSERT INTO assignments (
        cohort_id, lesson_id, title, description, type, due_date, total_points,
        ai_grading_enabled, ai_grading_mode, ai_grading_prompt, rubric_json,
        require_professor_review, created_by, questions_json
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
    `, [
      cohortResult.id,
      data.lesson_id || null,
      data.title,
      data.description || null,
      data.type,
      data.due_date,
      data.total_points || 100,
      data.use_ai_grading ? true : false,
      data.auto_grade ? "auto" : "assisted",
      data.ai_rubric || null,
      null,
      data.auto_grade ? false : true,
      user.userId,
      data.questions ? JSON.stringify(data.questions) : null
    ]);
    return c.json({
      success: true,
      data: { assignmentId: result.insertedId }
    });
  } catch (error) {
    console.error("Create assignment error:", error);
    return c.json({ success: false, error: "Failed to create assignment" }, 500);
  }
});
app$1.put("/:id", requireAuth, requireProfessor, async (c) => {
  try {
    const { id } = c.req.param();
    const data = await c.req.json();
    await execute(`
      UPDATE assignments 
      SET title = $1, description = $2, type = $3, due_date = $4, total_points = $5,
          ai_grading_enabled = $6, ai_grading_mode = $7, ai_grading_prompt = $8,
          rubric_json = $9, require_professor_review = $10, questions_json = $11,
          updated_at = NOW()
      WHERE id = $12
    `, [
      data.title,
      data.description,
      data.type,
      data.due_date || data.dueDate,
      data.total_points || data.totalPoints,
      data.use_ai_grading || data.aiGradingEnabled ? true : false,
      data.auto_grade ? "auto" : data.aiGradingMode || "assisted",
      data.ai_rubric || data.aiGradingPrompt,
      data.rubric ? JSON.stringify(data.rubric) : null,
      data.auto_grade === false || data.requireProfessorReview ? true : false,
      data.questions ? JSON.stringify(data.questions) : null,
      id
    ]);
    return c.json({ success: true });
  } catch (error) {
    console.error("Update assignment error:", error);
    return c.json({ success: false, error: "Failed to update assignment" }, 500);
  }
});
app$1.delete("/:id", requireAuth, requireProfessor, async (c) => {
  try {
    const { id } = c.req.param();
    await execute("DELETE FROM assignments WHERE id = $1", [id]);
    return c.json({ success: true });
  } catch (error) {
    console.error("Delete assignment error:", error);
    return c.json({ success: false, error: "Failed to delete assignment" }, 500);
  }
});
app$1.get("/:id/submissions", requireAuth, requireProfessor, async (c) => {
  try {
    const { id } = c.req.param();
    const submissions = await query(`
      SELECT s.*,
             u.student_id, u.full_name as student_name, u.email,
             grader.full_name as graded_by_name
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      LEFT JOIN users grader ON s.graded_by = grader.id
      WHERE s.assignment_id = $1
      ORDER BY s.submitted_at DESC
    `, [id]);
    for (const submission of submissions) {
      const files2 = await query(`
        SELECT * FROM submission_files WHERE submission_id = $1
      `, [submission.id]);
      submission.files = files2;
    }
    return c.json({ success: true, data: submissions });
  } catch (error) {
    console.error("Get submissions error:", error);
    return c.json({ success: false, error: "Failed to fetch submissions" }, 500);
  }
});
app$1.get("/my-assignments", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    let cohortId;
    if (user.role === "professor") {
      const cohort = await queryOne(`SELECT id FROM cohorts WHERE is_active = true LIMIT 1`);
      if (!cohort) return c.json({ success: true, data: [] });
      cohortId = cohort.id;
    } else {
      const enrollment = await queryOne(`
        SELECT cohort_id FROM enrollments 
        WHERE student_id = $1 AND status = 'active'
        LIMIT 1
      `, [user.userId]);
      if (!enrollment) return c.json({ success: true, data: [] });
      cohortId = enrollment.cohort_id;
    }
    const assignments = await query(`
      SELECT a.*,
             l.title as lesson_title,
             s.id as submission_id,
             s.status as submission_status,
             s.submitted_at,
             s.final_grade,
             s.ai_grade,
             s.feedback,
             s.professor_comments
      FROM assignments a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN submissions s ON a.id = s.assignment_id AND s.student_id = $1
      WHERE a.cohort_id = $2
      ORDER BY a.due_date ASC
    `, [user.userId, cohortId]);
    return c.json({ success: true, data: assignments });
  } catch (error) {
    console.error("Get my assignments error:", error);
    return c.json({ success: false, error: "Failed to fetch assignments" }, 500);
  }
});
app$1.post("/:id/submit", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const { id } = c.req.param();
    let cohortId;
    if (user.role === "professor") {
      const cohort = await queryOne(`SELECT id FROM cohorts WHERE is_active = true LIMIT 1`);
      if (!cohort) return c.json({ success: false, error: "No active cohort found" }, 400);
      cohortId = cohort.id;
    } else {
      const enrollment = await queryOne(`
        SELECT cohort_id FROM enrollments 
        WHERE student_id = $1 AND status = 'active'
        LIMIT 1
      `, [user.userId]);
      if (!enrollment) return c.json({ success: false, error: "You are not enrolled in any active cohort" }, 403);
      cohortId = enrollment.cohort_id;
    }
    const assignment = await queryOne(`
      SELECT id FROM assignments WHERE id = $1 AND cohort_id = $2
    `, [id, cohortId]);
    if (!assignment) {
      return c.json({ success: false, error: "Assignment not found or not available for your cohort" }, 404);
    }
    const data = await c.req.json();
    const existing = await queryOne(`
      SELECT id FROM submissions WHERE assignment_id = $1 AND student_id = $2
    `, [id, user.userId]);
    let submissionId;
    if (existing) {
      await execute(`
        UPDATE submissions
        SET submission_text = $1, status = 'submitted', submitted_at = NOW()
        WHERE id = $2
      `, [data.submissionText || null, existing.id]);
      submissionId = existing.id;
    } else {
      const result = await execute(`
        INSERT INTO submissions (assignment_id, student_id, submission_text, status, submitted_at)
        VALUES ($1, $2, $3, 'submitted', NOW())
      `, [id, user.userId, data.submissionText || null]);
      submissionId = result.insertedId;
    }
    if (data.files && data.files.length > 0) {
      for (const file of data.files) {
        await execute(`
          INSERT INTO submission_files (submission_id, file_name, file_type, file_size, r2_key)
          VALUES ($1, $2, $3, $4, $5)
        `, [submissionId, file.fileName, file.fileType, file.fileSize, file.r2Key]);
      }
    }
    return c.json({ success: true, data: { submissionId } });
  } catch (error) {
    console.error("Submit assignment error:", error);
    return c.json({ success: false, error: "Failed to submit assignment" }, 500);
  }
});
app$1.get("/student", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    let cohortId;
    if (user.role === "professor") {
      const cohort = await queryOne(`SELECT id FROM cohorts WHERE is_active = true LIMIT 1`);
      if (!cohort) return c.json({ success: true, data: [] });
      cohortId = cohort.id;
    } else {
      const enrollment = await queryOne(`
        SELECT cohort_id FROM enrollments 
        WHERE student_id = $1 AND status = 'active'
        LIMIT 1
      `, [user.userId]);
      if (!enrollment) return c.json({ success: true, data: [] });
      cohortId = enrollment.cohort_id;
    }
    const assignments = await query(`
      SELECT a.*,
             l.title as lesson_title,
             s.id as submission_id,
             s.status as submission_status,
             s.submitted_at,
             s.final_grade,
             s.ai_grade,
             s.feedback,
             s.professor_comments
      FROM assignments a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN submissions s ON a.id = s.assignment_id AND s.student_id = $1
      WHERE a.cohort_id = $2
      ORDER BY a.due_date ASC
    `, [user.userId, cohortId]);
    return c.json({ success: true, data: assignments });
  } catch (error) {
    console.error("Get student assignments error:", error);
    return c.json({ success: false, error: "Failed to fetch assignments" }, 500);
  }
});
app$1.post("/submit", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const formData = await c.req.formData();
    const assignmentId = formData.get("assignment_id");
    const submissionText = formData.get("submission_text") || null;
    const files2 = formData.getAll("files");
    if (!assignmentId) {
      return c.json({ success: false, error: "Assignment ID is required" }, 400);
    }
    let cohortId;
    if (user.role === "professor") {
      const cohort = await queryOne(`SELECT id FROM cohorts WHERE is_active = true LIMIT 1`);
      if (!cohort) return c.json({ success: false, error: "No active cohort found" }, 400);
      cohortId = cohort.id;
    } else {
      const enrollment = await queryOne(`
        SELECT cohort_id FROM enrollments 
        WHERE student_id = $1 AND status = 'active'
        LIMIT 1
      `, [user.userId]);
      if (!enrollment) return c.json({ success: false, error: "You are not enrolled in any active cohort" }, 403);
      cohortId = enrollment.cohort_id;
    }
    const assignment = await queryOne(`
      SELECT id FROM assignments WHERE id = $1 AND cohort_id = $2
    `, [assignmentId, cohortId]);
    if (!assignment) {
      return c.json({ success: false, error: "Assignment not found or not available for your cohort" }, 404);
    }
    const existing = await queryOne(`
      SELECT id FROM submissions WHERE assignment_id = $1 AND student_id = $2
    `, [assignmentId, user.userId]);
    let submissionId;
    if (existing) {
      await execute(`
        UPDATE submissions
        SET submission_text = $1, status = 'submitted', submitted_at = NOW()
        WHERE id = $2
      `, [submissionText, existing.id]);
      submissionId = existing.id;
      const oldFiles = await query(`
        SELECT file_path FROM submission_files WHERE submission_id = $1
      `, [submissionId]);
      for (const oldFile of oldFiles || []) {
        if (oldFile.file_path) {
          try {
            fs.unlinkSync(oldFile.file_path);
          } catch (e) {
          }
        }
      }
      await execute(`
        DELETE FROM submission_files WHERE submission_id = $1
      `, [submissionId]);
    } else {
      const result = await execute(`
        INSERT INTO submissions (assignment_id, student_id, submission_text, status, submitted_at)
        VALUES ($1, $2, $3, 'submitted', NOW())
      `, [assignmentId, user.userId, submissionText]);
      submissionId = result.insertedId;
    }
    const uploadsDir = path.join(process.cwd(), "uploads", "submissions", String(submissionId));
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    let filesUploaded = 0;
    for (const file of files2) {
      if (!(file instanceof File)) continue;
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substring(7);
      const fileExt = file.name.split(".").pop() || "bin";
      const fileName = `${timestamp}-${randomStr}.${fileExt}`;
      const filePath = path.join(uploadsDir, fileName);
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      fs.writeFileSync(filePath, buffer);
      await execute(`
        INSERT INTO submission_files (submission_id, file_name, file_type, file_size, file_path)
        VALUES ($1, $2, $3, $4, $5)
      `, [submissionId, file.name, file.type, file.size, filePath]);
      filesUploaded++;
    }
    return c.json({
      success: true,
      data: {
        submissionId,
        filesUploaded
      }
    });
  } catch (error) {
    console.error("Submit assignment error:", error);
    return c.json({ success: false, error: "Failed to submit assignment" }, 500);
  }
});
app$1.get("/:id/my-submission", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const { id } = c.req.param();
    const submission = await queryOne(`
      SELECT s.*, a.title as assignment_title, a.total_points, a.questions_json
      FROM submissions s
      JOIN assignments a ON s.assignment_id = a.id
      WHERE s.assignment_id = $1 AND s.student_id = $2
    `, [id, user.userId]);
    if (!submission) {
      return c.json({ success: true, data: null });
    }
    const files2 = await query(`
      SELECT * FROM submission_files WHERE submission_id = $1
    `, [submission.id]);
    submission.files = files2;
    if (submission.ai_feedback) {
      try {
        submission.ai_feedback = JSON.parse(submission.ai_feedback);
      } catch (e) {
      }
    }
    if (submission.answers_json) {
      try {
        submission.answers = JSON.parse(submission.answers_json);
      } catch (e) {
        submission.answers = [];
      }
    }
    if (submission.questions_json) {
      try {
        submission.questions = JSON.parse(submission.questions_json);
      } catch (e) {
        submission.questions = [];
      }
    }
    return c.json({ success: true, data: submission });
  } catch (error) {
    console.error("Get my submission error:", error);
    return c.json({ success: false, error: "Failed to fetch submission" }, 500);
  }
});
app$1.get("/:id", requireAuth, async (c) => {
  try {
    const { id } = c.req.param();
    const user = c.get("user");
    const assignment = await queryOne(`
      SELECT a.*, l.title as lesson_title
      FROM assignments a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      WHERE a.id = $1
    `, [id]);
    if (!assignment) {
      return c.json({ success: false, error: "Assignment not found" }, 404);
    }
    if (assignment.questions_json) {
      try {
        assignment.questions = JSON.parse(assignment.questions_json);
      } catch (e) {
        assignment.questions = [];
      }
    } else {
      assignment.questions = [];
    }
    const existingSubmission = await queryOne(`
      SELECT * FROM submissions WHERE assignment_id = $1 AND student_id = $2
    `, [id, user.userId]);
    if (existingSubmission == null ? void 0 : existingSubmission.answers_json) {
      try {
        existingSubmission.answers = JSON.parse(existingSubmission.answers_json);
      } catch (e) {
        existingSubmission.answers = [];
      }
    }
    if (existingSubmission == null ? void 0 : existingSubmission.ai_feedback) {
      try {
        existingSubmission.ai_feedback = JSON.parse(existingSubmission.ai_feedback);
      } catch (e) {
      }
    }
    return c.json({
      success: true,
      data: {
        assignment,
        submission: existingSubmission
      }
    });
  } catch (error) {
    console.error("Get assignment error:", error);
    return c.json({ success: false, error: "Failed to fetch assignment" }, 500);
  }
});
app$1.post("/:id/submit-answers", requireAuth, async (c) => {
  try {
    const { id } = c.req.param();
    const user = c.get("user");
    let answers;
    let notes = "";
    let files2 = [];
    const contentType = c.req.header("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const formData = await c.req.formData();
      const answersStr = formData.get("answers");
      answers = JSON.parse(answersStr || "[]");
      notes = formData.get("notes") || "";
      files2 = formData.getAll("files");
    } else {
      const data = await c.req.json();
      answers = data.answers;
    }
    const assignment = await queryOne(`
      SELECT * FROM assignments WHERE id = $1
    `, [id]);
    if (!assignment) {
      return c.json({ success: false, error: "Assignment not found" }, 404);
    }
    const existingSubmission = await queryOne(`
      SELECT * FROM submissions WHERE assignment_id = $1 AND student_id = $2
    `, [id, user.userId]);
    let submissionId;
    const answersJson = JSON.stringify(answers);
    if (existingSubmission) {
      await execute(`
        UPDATE submissions SET answers_json = $1, notes = $2, status = 'submitted', submitted_at = NOW(), updated_at = NOW()
        WHERE id = $3
      `, [answersJson, notes || null, existingSubmission.id]);
      submissionId = existingSubmission.id;
    } else {
      const result = await execute(`
        INSERT INTO submissions (assignment_id, student_id, answers_json, notes, status, submitted_at)
        VALUES ($1, $2, $3, $4, 'submitted', NOW())
      `, [id, user.userId, answersJson, notes || null]);
      submissionId = result.insertedId;
    }
    if (files2.length > 0) {
      for (const file of files2) {
        const buffer = Buffer.from(await file.arrayBuffer());
        await execute(`
          INSERT INTO submission_files (submission_id, file_name, file_type, file_size, file_data)
          VALUES ($1, $2, $3, $4, $5)
        `, [submissionId, file.name, file.type, buffer.length, buffer]);
      }
    }
    if (assignment.ai_grading_enabled && assignment.ai_grading_mode === "auto") {
      try {
        const questions = JSON.parse(assignment.questions_json || "[]");
        const gradingAnswers = answers;
        const gradingResult = await gradeSubmission(questions, answers, assignment.ai_grading_prompt);
        await execute(`
          UPDATE submissions 
          SET ai_feedback = $1, ai_score = $2, 
              score = $3, status = 'graded', graded_at = NOW()
          WHERE id = $4
        `, [
          JSON.stringify(gradingResult),
          gradingResult.totalScore,
          assignment.require_professor_review ? null : gradingResult.totalScore,
          submissionId
        ]);
        return c.json({
          success: true,
          data: {
            submissionId,
            autoGraded: true,
            gradingResult
          }
        });
      } catch (gradeError) {
        console.error("AI grading error:", gradeError);
      }
    }
    return c.json({ success: true, data: { submissionId, autoGraded: false } });
  } catch (error) {
    console.error("Submit answers error:", error);
    return c.json({ success: false, error: "Failed to submit answers" }, 500);
  }
});
app$1.post("/submissions/:submissionId/ai-grade", requireAuth, requireProfessor, async (c) => {
  try {
    const { submissionId } = c.req.param();
    const submission = await queryOne(`
      SELECT s.*, a.questions_json, a.ai_grading_prompt, a.total_points
      FROM submissions s
      JOIN assignments a ON s.assignment_id = a.id
      WHERE s.id = $1
    `, [submissionId]);
    if (!submission) {
      return c.json({ success: false, error: "Submission not found" }, 404);
    }
    const questions = JSON.parse(submission.questions_json || "[]");
    const answers = JSON.parse(submission.answers_json || "[]");
    const gradingResult = await gradeSubmission(questions, answers, submission.ai_grading_prompt);
    await execute(`
      UPDATE submissions 
      SET ai_feedback = $1, ai_score = $2, updated_at = NOW()
      WHERE id = $3
    `, [JSON.stringify(gradingResult), gradingResult.totalScore, submissionId]);
    return c.json({ success: true, data: gradingResult });
  } catch (error) {
    console.error("AI grade error:", error);
    return c.json({ success: false, error: "Failed to grade with AI" }, 500);
  }
});
app$1.post("/submissions/:submissionId/finalize-grade", requireAuth, requireProfessor, async (c) => {
  try {
    const { submissionId } = c.req.param();
    const user = c.get("user");
    const data = await c.req.json();
    await execute(`
      UPDATE submissions 
      SET score = $1, feedback = $2, status = 'graded', 
          graded_by = $3, graded_at = NOW(), updated_at = NOW()
      WHERE id = $4
    `, [data.score, data.feedback, user.userId, submissionId]);
    return c.json({ success: true });
  } catch (error) {
    console.error("Finalize grade error:", error);
    return c.json({ success: false, error: "Failed to finalize grade" }, 500);
  }
});
let connectionSettings;
async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY ? "repl " + process.env.REPL_IDENTITY : process.env.WEB_REPL_RENEWAL ? "depl " + process.env.WEB_REPL_RENEWAL : null;
  if (!xReplitToken) {
    throw new Error("X-Replit-Token not found for repl/depl");
  }
  connectionSettings = await fetch(
    "https://" + hostname + "/api/v2/connection?include_secrets=true&connector_names=sendgrid",
    {
      headers: {
        "Accept": "application/json",
        "X-Replit-Token": xReplitToken
      }
    }
  ).then((res) => res.json()).then((data) => {
    var _a;
    return (_a = data.items) == null ? void 0 : _a[0];
  });
  if (!connectionSettings || (!connectionSettings.settings.api_key || !connectionSettings.settings.from_email)) {
    throw new Error("SendGrid not connected");
  }
  return { apiKey: connectionSettings.settings.api_key, email: connectionSettings.settings.from_email };
}
async function getUncachableSendGridClient() {
  const { apiKey, email: email2 } = await getCredentials();
  sgMail.setApiKey(apiKey);
  return {
    client: sgMail,
    fromEmail: email2
  };
}
const qa = new Hono();
qa.use("/*", requireAuth);
async function createNotification(userId, type, message, referenceId, referenceType) {
  try {
    await execute(`
      INSERT INTO notifications (user_id, type, message, reference_id, reference_type)
      VALUES ($1, $2, $3, $4, $5)
    `, [userId, type, message, referenceId || null, referenceType || null]);
  } catch (err) {
    console.error("Failed to create notification:", err);
  }
}
qa.get("/questions", async (c) => {
  try {
    const user = c.get("user");
    const enrollment = await queryOne(
      `SELECT cohort_id FROM enrollments WHERE student_id = $1 AND status = 'active' LIMIT 1`,
      [user.userId]
    );
    const cohortId = (enrollment == null ? void 0 : enrollment.cohort_id) || null;
    const questions = await query(`
      SELECT 
        q.*,
        u.full_name as student_name,
        l.title as lesson_title,
        (SELECT COUNT(*) FROM question_replies WHERE question_id = q.id)::int as reply_count
      FROM questions q
      LEFT JOIN users u ON q.student_id = u.id
      LEFT JOIN lessons l ON q.lesson_id = l.id
      WHERE q.student_id = $1
         OR (q.is_public = true AND q.cohort_id = $2)
      ORDER BY q.created_at DESC
    `, [user.userId, cohortId]);
    for (const question of questions) {
      const replies = await query(`
        SELECT qr.*, u.full_name as author_name, u.role as author_role
        FROM question_replies qr
        LEFT JOIN users u ON qr.user_id = u.id
        WHERE qr.question_id = $1
        ORDER BY qr.created_at ASC
      `, [question.id]);
      question.replies = replies;
    }
    return c.json({
      success: true,
      data: { questions: questions || [] }
    });
  } catch (error) {
    console.error("Get questions error:", error);
    return c.json({ success: false, error: "Failed to fetch questions" }, 500);
  }
});
qa.post("/questions", async (c) => {
  try {
    const user = c.get("user");
    const { title, content, lesson_id, is_public } = await c.req.json();
    if (!title || !content) {
      return c.json({ success: false, error: "Title and content are required" }, 400);
    }
    const enrollment = await queryOne(
      `SELECT cohort_id FROM enrollments WHERE student_id = $1 AND status = 'active' LIMIT 1`,
      [user.userId]
    );
    if (!enrollment) {
      return c.json({ success: false, error: "Student is not enrolled in any cohort" }, 400);
    }
    const result = await execute(`
      INSERT INTO questions (student_id, cohort_id, lesson_id, title, content, status, is_public)
      VALUES ($1, $2, $3, $4, $5, 'open', $6)
    `, [user.userId, enrollment.cohort_id, lesson_id || null, title, content, is_public ? true : false]);
    const studentInfo = await queryOne(
      "SELECT full_name, email FROM users WHERE id = $1",
      [user.userId]
    );
    const professors = await query(
      `SELECT id FROM users WHERE role IN ('professor', 'admin') AND is_active = true`
    );
    for (const prof of professors) {
      await createNotification(
        prof.id,
        "new_question",
        `New question from ${(studentInfo == null ? void 0 : studentInfo.full_name) || "Student"}: "${title}"`,
        result.insertedId,
        "question"
      );
    }
    const notifyEmail = process.env.PROFESSOR_NOTIFICATION_EMAIL;
    if (notifyEmail) {
      try {
        const { client, fromEmail } = await getUncachableSendGridClient();
        await client.send({
          to: notifyEmail,
          from: { email: fromEmail, name: "Finance Course LMS" },
          subject: `[Q&A] New Question: ${title}`,
          text: `New question from ${(studentInfo == null ? void 0 : studentInfo.full_name) || "Student"}:

${title}

${content}`,
          html: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 15px 20px; border-radius: 8px 8px 0 0;">
              <h1 style="color: white; margin: 0; font-size: 18px;">Finance Course LMS</h1>
              <p style="color: rgba(255,255,255,0.8); margin: 4px 0 0 0; font-size: 13px;">New Student Question</p>
            </div>
            <div style="padding: 20px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
              <p style="color: #6b7280; margin: 0 0 8px 0;">From: <strong>${(studentInfo == null ? void 0 : studentInfo.full_name) || "Student"}</strong> (${(studentInfo == null ? void 0 : studentInfo.email) || ""})</p>
              <h2 style="margin: 0 0 12px 0; color: #1f2937;">${title}</h2>
              <div style="background: #f9fafb; padding: 12px 16px; border-radius: 6px; border-left: 3px solid #6366f1;">
                ${content.replace(/\n/g, "<br>")}
              </div>
              <p style="margin-top: 16px; font-size: 13px; color: #9ca3af;">Reply via the <a href="#" style="color: #6366f1;">Admin Panel Q&A tab</a></p>
            </div>
          </div>`
        });
      } catch (emailErr) {
        console.error("Q&A notification email failed:", emailErr);
      }
    }
    return c.json({
      success: true,
      data: { id: result.insertedId },
      message: "Question created successfully"
    });
  } catch (error) {
    console.error("Create question error:", error);
    return c.json({ success: false, error: "Failed to create question" }, 500);
  }
});
qa.post("/questions/:id/replies", async (c) => {
  try {
    const user = c.get("user");
    const questionId = parseInt(c.req.param("id"));
    const { content } = await c.req.json();
    if (!content) {
      return c.json({ success: false, error: "Content is required" }, 400);
    }
    const question = await queryOne(
      "SELECT * FROM questions WHERE id = $1",
      [questionId]
    );
    if (!question) {
      return c.json({ success: false, error: "Question not found" }, 404);
    }
    if (user.role === "student" && question.student_id !== user.userId) {
      return c.json({ success: false, error: "You can only reply to your own questions" }, 403);
    }
    const result = await execute(`
      INSERT INTO question_replies (question_id, user_id, content)
      VALUES ($1, $2, $3)
    `, [questionId, user.userId, content]);
    await execute(`UPDATE questions SET updated_at = NOW() WHERE id = $1`, [questionId]);
    if (user.role === "student" && question.student_id === user.userId) {
      const professors = await query(
        `SELECT id FROM users WHERE role IN ('professor', 'admin') AND is_active = true`
      );
      const studentInfo = await queryOne(
        "SELECT full_name FROM users WHERE id = $1",
        [user.userId]
      );
      for (const prof of professors) {
        await createNotification(
          prof.id,
          "question_followup",
          `${(studentInfo == null ? void 0 : studentInfo.full_name) || "Student"} added a follow-up to: "${question.title}"`,
          questionId,
          "question"
        );
      }
    }
    return c.json({
      success: true,
      data: { id: result.insertedId },
      message: "Reply added successfully"
    });
  } catch (error) {
    console.error("Add reply error:", error);
    return c.json({ success: false, error: "Failed to add reply" }, 500);
  }
});
qa.get("/announcements", async (c) => {
  try {
    const user = c.get("user");
    const enrollment = await queryOne(
      `SELECT cohort_id FROM enrollments WHERE student_id = $1 AND status = 'active' LIMIT 1`,
      [user.userId]
    );
    const cohortId = (enrollment == null ? void 0 : enrollment.cohort_id) || null;
    const announcements = await query(`
      SELECT 
        a.*,
        u.full_name as author_name,
        CASE WHEN ar.id IS NOT NULL THEN true ELSE false END as is_read
      FROM announcements a
      LEFT JOIN users u ON a.author_id = u.id
      LEFT JOIN announcement_reads ar ON a.id = ar.announcement_id AND ar.user_id = $1
      WHERE a.is_global = true OR a.cohort_id = $2
      ORDER BY a.created_at DESC
    `, [user.userId, cohortId]);
    return c.json({
      success: true,
      data: { announcements: announcements || [] }
    });
  } catch (error) {
    console.error("Get announcements error:", error);
    return c.json({ success: false, error: "Failed to fetch announcements" }, 500);
  }
});
qa.post("/announcements/:id/read", async (c) => {
  try {
    const user = c.get("user");
    const announcementId = parseInt(c.req.param("id"));
    const announcement = await queryOne("SELECT * FROM announcements WHERE id = $1", [announcementId]);
    if (!announcement) {
      return c.json({ success: false, error: "Announcement not found" }, 404);
    }
    const existing = await queryOne(
      "SELECT id FROM announcement_reads WHERE announcement_id = $1 AND user_id = $2",
      [announcementId, user.userId]
    );
    if (!existing) {
      await execute(`
        INSERT INTO announcement_reads (announcement_id, user_id, read_at)
        VALUES ($1, $2, NOW())
      `, [announcementId, user.userId]);
    }
    return c.json({
      success: true,
      message: "Announcement marked as read"
    });
  } catch (error) {
    console.error("Mark announcement read error:", error);
    return c.json({ success: false, error: "Failed to mark announcement as read" }, 500);
  }
});
qa.get("/unread-count", async (c) => {
  try {
    const user = c.get("user");
    const enrollment = await queryOne(
      `SELECT cohort_id FROM enrollments WHERE student_id = $1 AND status = 'active' LIMIT 1`,
      [user.userId]
    );
    const cohortId = (enrollment == null ? void 0 : enrollment.cohort_id) || null;
    const unreadAnnouncementsResult = await queryOne(`
      SELECT COUNT(*)::int as count
      FROM announcements a
      WHERE (a.is_global = true OR a.cohort_id = $1)
        AND NOT EXISTS (
          SELECT 1 FROM announcement_reads ar 
          WHERE ar.announcement_id = a.id AND ar.user_id = $2
        )
    `, [cohortId, user.userId]);
    const unansweredQuestionsResult = await queryOne(`
      SELECT COUNT(*)::int as count
      FROM questions q
      WHERE q.student_id = $1 
        AND q.status = 'open'
        AND NOT EXISTS (
          SELECT 1 FROM question_replies qr WHERE qr.question_id = q.id
        )
    `, [user.userId]);
    return c.json({
      success: true,
      data: {
        unreadAnnouncements: (unreadAnnouncementsResult == null ? void 0 : unreadAnnouncementsResult.count) || 0,
        unansweredQuestions: (unansweredQuestionsResult == null ? void 0 : unansweredQuestionsResult.count) || 0
      }
    });
  } catch (error) {
    console.error("Get unread count error:", error);
    return c.json({ success: false, error: "Failed to fetch unread count" }, 500);
  }
});
qa.get("/notifications", async (c) => {
  try {
    const user = c.get("user");
    const notifications = await query(`
      SELECT * FROM notifications
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT 50
    `, [user.userId]);
    const unreadResult = await queryOne(`
      SELECT COUNT(*)::int as count
      FROM notifications
      WHERE user_id = $1 AND is_read = false
    `, [user.userId]);
    return c.json({
      success: true,
      data: {
        notifications: notifications || [],
        unreadCount: (unreadResult == null ? void 0 : unreadResult.count) || 0
      }
    });
  } catch (error) {
    console.error("Get notifications error:", error);
    return c.json({ success: false, error: "Failed to fetch notifications" }, 500);
  }
});
qa.get("/notifications/unread-count", async (c) => {
  try {
    const user = c.get("user");
    const result = await queryOne(`
      SELECT COUNT(*)::int as count
      FROM notifications
      WHERE user_id = $1 AND is_read = false
    `, [user.userId]);
    return c.json({
      success: true,
      data: { unreadCount: (result == null ? void 0 : result.count) || 0 }
    });
  } catch (error) {
    console.error("Get notification unread count error:", error);
    return c.json({ success: false, error: "Failed to fetch unread count" }, 500);
  }
});
qa.post("/notifications/:id/read", async (c) => {
  try {
    const user = c.get("user");
    const notificationId = parseInt(c.req.param("id"));
    await execute(`
      UPDATE notifications SET is_read = true
      WHERE id = $1 AND user_id = $2
    `, [notificationId, user.userId]);
    return c.json({
      success: true,
      message: "Notification marked as read"
    });
  } catch (error) {
    console.error("Mark notification read error:", error);
    return c.json({ success: false, error: "Failed to mark notification as read" }, 500);
  }
});
qa.post("/notifications/read-all", async (c) => {
  try {
    const user = c.get("user");
    await execute(`
      UPDATE notifications SET is_read = true
      WHERE user_id = $1 AND is_read = false
    `, [user.userId]);
    return c.json({
      success: true,
      message: "All notifications marked as read"
    });
  } catch (error) {
    console.error("Mark all notifications read error:", error);
    return c.json({ success: false, error: "Failed to mark notifications as read" }, 500);
  }
});
qa.use("/admin/*", requireProfessor);
qa.get("/admin/questions", async (c) => {
  try {
    const cohortId = c.req.query("cohort_id");
    const status = c.req.query("status");
    const visibility = c.req.query("visibility");
    let sql = `
      SELECT 
        q.*,
        u.full_name as student_name,
        l.title as lesson_title,
        c.name as cohort_name,
        (SELECT COUNT(*) FROM question_replies WHERE question_id = q.id)::int as reply_count
      FROM questions q
      LEFT JOIN users u ON q.student_id = u.id
      LEFT JOIN lessons l ON q.lesson_id = l.id
      LEFT JOIN cohorts c ON q.cohort_id = c.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;
    if (cohortId) {
      sql += ` AND q.cohort_id = $${paramIndex}`;
      params.push(parseInt(cohortId));
      paramIndex++;
    }
    if (status) {
      sql += ` AND q.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }
    if (visibility === "public") {
      sql += ` AND q.is_public = true`;
    } else if (visibility === "private") {
      sql += ` AND q.is_public = false`;
    }
    sql += " ORDER BY q.created_at DESC";
    const questions = await query(sql, params);
    for (const question of questions) {
      const replies = await query(`
        SELECT qr.*, u.full_name as author_name, u.role as author_role
        FROM question_replies qr
        LEFT JOIN users u ON qr.user_id = u.id
        WHERE qr.question_id = $1
        ORDER BY qr.created_at ASC
      `, [question.id]);
      question.replies = replies;
    }
    return c.json({
      success: true,
      data: { questions: questions || [] }
    });
  } catch (error) {
    console.error("Get admin questions error:", error);
    return c.json({ success: false, error: "Failed to fetch questions" }, 500);
  }
});
qa.post("/admin/questions/:id/replies", async (c) => {
  try {
    const user = c.get("user");
    const questionId = parseInt(c.req.param("id"));
    const { content } = await c.req.json();
    if (!content) {
      return c.json({ success: false, error: "Content is required" }, 400);
    }
    const question = await queryOne(
      "SELECT * FROM questions WHERE id = $1",
      [questionId]
    );
    if (!question) {
      return c.json({ success: false, error: "Question not found" }, 404);
    }
    const result = await execute(`
      INSERT INTO question_replies (question_id, user_id, content)
      VALUES ($1, $2, $3)
    `, [questionId, user.userId, content]);
    await execute(`UPDATE questions SET updated_at = NOW() WHERE id = $1`, [questionId]);
    const profInfo = await queryOne(
      "SELECT full_name FROM users WHERE id = $1",
      [user.userId]
    );
    await createNotification(
      question.student_id,
      "professor_reply",
      `${(profInfo == null ? void 0 : profInfo.full_name) || "Professor"} replied to your question: "${question.title}"`,
      questionId,
      "question"
    );
    return c.json({
      success: true,
      data: { id: result.insertedId },
      message: "Reply added successfully"
    });
  } catch (error) {
    console.error("Add admin reply error:", error);
    return c.json({ success: false, error: "Failed to add reply" }, 500);
  }
});
qa.put("/admin/questions/:id/resolve", async (c) => {
  try {
    const questionId = parseInt(c.req.param("id"));
    const question = await queryOne("SELECT id FROM questions WHERE id = $1", [questionId]);
    if (!question) {
      return c.json({ success: false, error: "Question not found" }, 404);
    }
    await execute(`
      UPDATE questions SET status = 'resolved', updated_at = NOW() WHERE id = $1
    `, [questionId]);
    return c.json({
      success: true,
      message: "Question marked as resolved"
    });
  } catch (error) {
    console.error("Resolve question error:", error);
    return c.json({ success: false, error: "Failed to resolve question" }, 500);
  }
});
qa.get("/admin/announcements", async (c) => {
  try {
    const announcements = await query(`
      SELECT 
        a.*,
        u.full_name as author_name,
        c.name as cohort_name,
        (SELECT COUNT(*) FROM announcement_reads WHERE announcement_id = a.id)::int as read_count
      FROM announcements a
      LEFT JOIN users u ON a.author_id = u.id
      LEFT JOIN cohorts c ON a.cohort_id = c.id
      ORDER BY a.created_at DESC
    `);
    return c.json({
      success: true,
      data: { announcements: announcements || [] }
    });
  } catch (error) {
    console.error("Get admin announcements error:", error);
    return c.json({ success: false, error: "Failed to fetch announcements" }, 500);
  }
});
qa.post("/admin/announcements", async (c) => {
  try {
    const user = c.get("user");
    const { title, content, cohort_id, is_global } = await c.req.json();
    if (!title || !content) {
      return c.json({ success: false, error: "Title and content are required" }, 400);
    }
    const result = await execute(`
      INSERT INTO announcements (author_id, cohort_id, title, content, is_global)
      VALUES ($1, $2, $3, $4, $5)
    `, [user.userId, cohort_id || null, title, content, is_global ? true : false]);
    return c.json({
      success: true,
      data: { id: result.insertedId },
      message: "Announcement created successfully"
    });
  } catch (error) {
    console.error("Create announcement error:", error);
    return c.json({ success: false, error: "Failed to create announcement" }, 500);
  }
});
qa.put("/admin/announcements/:id", async (c) => {
  try {
    const announcementId = parseInt(c.req.param("id"));
    const { title, content, cohort_id, is_global } = await c.req.json();
    const announcement = await queryOne("SELECT * FROM announcements WHERE id = $1", [announcementId]);
    if (!announcement) {
      return c.json({ success: false, error: "Announcement not found" }, 404);
    }
    await execute(`
      UPDATE announcements 
      SET title = $1, content = $2, cohort_id = $3, is_global = $4, updated_at = NOW()
      WHERE id = $5
    `, [title, content, cohort_id || null, is_global ? true : false, announcementId]);
    return c.json({
      success: true,
      message: "Announcement updated successfully"
    });
  } catch (error) {
    console.error("Update announcement error:", error);
    return c.json({ success: false, error: "Failed to update announcement" }, 500);
  }
});
qa.delete("/admin/announcements/:id", async (c) => {
  try {
    const announcementId = parseInt(c.req.param("id"));
    const announcement = await queryOne("SELECT * FROM announcements WHERE id = $1", [announcementId]);
    if (!announcement) {
      return c.json({ success: false, error: "Announcement not found" }, 404);
    }
    await execute("DELETE FROM announcements WHERE id = $1", [announcementId]);
    return c.json({
      success: true,
      message: "Announcement deleted successfully"
    });
  } catch (error) {
    console.error("Delete announcement error:", error);
    return c.json({ success: false, error: "Failed to delete announcement" }, 500);
  }
});
const email = new Hono();
email.use("/*", requireAuth);
email.use("/*", requireProfessor);
email.post("/send", async (c) => {
  var _a, _b;
  try {
    const { subject, html_body, text_body, recipient_type, cohort_id, student_ids, cc_emails, extra_recipients } = await c.req.json();
    if (!subject || !html_body && !text_body) {
      return c.json({ success: false, error: "Subject and body are required" }, 400);
    }
    let recipients = [];
    if (recipient_type === "all") {
      recipients = await query(
        `SELECT u.id, u.email, u.full_name FROM users u WHERE u.role = 'student' AND u.is_active = true ORDER BY u.full_name`
      );
    } else if (recipient_type === "cohort" && cohort_id) {
      recipients = await query(
        `SELECT u.id, u.email, u.full_name FROM users u
         JOIN enrollments e ON u.id = e.student_id AND e.status = 'active'
         WHERE e.cohort_id = $1 AND u.role = 'student' AND u.is_active = true
         ORDER BY u.full_name`,
        [cohort_id]
      );
    } else if (recipient_type === "selected" && (student_ids == null ? void 0 : student_ids.length) > 0) {
      const placeholders = student_ids.map((_, i) => `$${i + 1}`).join(",");
      recipients = await query(
        `SELECT id, email, full_name FROM users WHERE id IN (${placeholders}) AND role = 'student' AND is_active = true`,
        student_ids
      );
    } else {
      return c.json({ success: false, error: "Invalid recipient selection" }, 400);
    }
    if (recipients.length === 0) {
      return c.json({ success: false, error: "No recipients found" }, 400);
    }
    if (Array.isArray(extra_recipients) && extra_recipients.length > 0) {
      for (const extraEmail of extra_recipients) {
        if (extraEmail && extraEmail.includes("@") && !extraEmail.includes("@placeholder.")) {
          recipients.push({ id: 0, email: extraEmail.trim(), full_name: extraEmail.trim() });
        }
      }
    }
    const validRecipients = recipients.filter((r) => r.email && !r.email.includes("@placeholder."));
    if (validRecipients.length === 0) {
      return c.json({ success: false, error: "No valid email addresses found (all are placeholders)" }, 400);
    }
    const { client, fromEmail } = await getUncachableSendGridClient();
    const professorName = ((_a = c.get("user")) == null ? void 0 : _a.full_name) || "Professor";
    let bccList = [];
    if (Array.isArray(cc_emails) && cc_emails.length > 0) {
      bccList = cc_emails.filter((e) => e && e !== fromEmail);
    } else {
      const staffBcc = await query(
        `SELECT email FROM users WHERE role = 'professor' AND is_active = true AND email NOT LIKE '%@placeholder.%'`
      );
      bccList = staffBcc.map((s) => s.email).filter((e) => e !== fromEmail);
    }
    let sent = 0;
    let failed = 0;
    const errors = [];
    const batchSize = 20;
    for (let i = 0; i < validRecipients.length; i += batchSize) {
      const batch = validRecipients.slice(i, i + batchSize);
      for (const r of batch) {
        const nameParts = (r.full_name || "").split(" ");
        const isAllCapsFirst = nameParts[0] && nameParts[0] === nameParts[0].toUpperCase() && nameParts.length > 1;
        const givenName = isAllCapsFirst ? nameParts.slice(1).join(" ") : nameParts[0] || "";
        const surname = isAllCapsFirst ? nameParts[0] : nameParts.length > 1 ? nameParts[nameParts.length - 1] : "";
        const fullName = r.full_name || "";
        const personalizedHtml = (html_body || `<p>${text_body}</p>`).replace(/\{\{first_name\}\}/g, givenName).replace(/\{\{surname\}\}/g, surname).replace(/\{\{full_name\}\}/g, fullName).replace(/\{\{email\}\}/g, r.email);
        const personalizedText = (text_body || "").replace(/\{\{first_name\}\}/g, givenName).replace(/\{\{surname\}\}/g, surname).replace(/\{\{full_name\}\}/g, fullName).replace(/\{\{email\}\}/g, r.email);
        try {
          await client.send({
            to: r.email,
            from: { email: fromEmail, name: professorName },
            subject,
            text: personalizedText,
            html: personalizedHtml
          });
          sent++;
        } catch (individualErr) {
          failed++;
          errors.push(`${r.email}: ${(individualErr == null ? void 0 : individualErr.message) || "Failed"}`);
        }
      }
    }
    if (bccList.length > 0 && sent > 0) {
      try {
        await client.send({
          to: bccList.map((e) => ({ email: e })),
          from: { email: fromEmail, name: professorName },
          subject,
          text: text_body || "",
          html: html_body || `<p>${text_body}</p>`
        });
      } catch (bccErr) {
        console.error("Staff copy email error:", bccErr == null ? void 0 : bccErr.message);
      }
    }
    await execute(
      `INSERT INTO email_log (sender_id, subject, body_html, recipient_count, sent_count, failed_count, recipient_type, cohort_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [(_b = c.get("user")) == null ? void 0 : _b.id, subject, html_body || text_body, validRecipients.length, sent, failed, recipient_type, cohort_id || null]
    );
    const skippedPlaceholders = recipients.length - validRecipients.length;
    return c.json({
      success: true,
      data: {
        sent,
        failed,
        total: validRecipients.length,
        skipped_placeholder: skippedPlaceholders,
        errors: errors.length > 0 ? errors : void 0
      }
    });
  } catch (error) {
    console.error("Email send error:", error);
    return c.json({ success: false, error: error.message || "Failed to send emails" }, 500);
  }
});
email.get("/staff", async (c) => {
  try {
    const staff = await query(
      `SELECT id, email, full_name FROM users WHERE role = 'professor' AND is_active = true AND email NOT LIKE '%@placeholder.%' ORDER BY full_name`
    );
    return c.json({ success: true, data: { staff } });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
email.get("/log", async (c) => {
  try {
    const logs = await query(
      `SELECT * FROM email_log ORDER BY sent_at DESC LIMIT 50`
    );
    return c.json({ success: true, data: { logs } });
  } catch (error) {
    console.error("Email log error:", error);
    return c.json({ success: false, error: "Failed to fetch email log" }, 500);
  }
});
email.post("/test", async (c) => {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i;
  try {
    const body = await c.req.json().catch(() => ({}));
    const testRecipient = (_a = body.test_email) == null ? void 0 : _a.trim();
    const customSubject = (_b = body.subject) == null ? void 0 : _b.trim();
    const customHtml = (_c = body.html_body) == null ? void 0 : _c.trim();
    const { client, fromEmail } = await getUncachableSendGridClient();
    const recipientEmail = testRecipient || ((_d = c.get("user")) == null ? void 0 : _d.email) || fromEmail;
    const defaultHtml = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="color: white; margin: 0;">Finance Course LMS</h1>
        </div>
        <div style="padding: 20px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
          <p>This is a test email from the Finance Course LMS email system.</p>
          <p>If you received this, email sending is working correctly!</p>
          <p style="color: #6b7280; font-size: 12px;">Sent from: ${fromEmail}</p>
        </div>
      </div>`;
    await client.send({
      to: recipientEmail,
      from: { email: fromEmail, name: "Finance Course LMS" },
      subject: customSubject || "Test Email - Finance Course LMS",
      text: customHtml ? customHtml.replace(/<[^>]+>/g, "") : "This is a test email from the Finance Course LMS.",
      html: customHtml || defaultHtml
    });
    return c.json({
      success: true,
      data: { message: `Test email sent to ${recipientEmail}` }
    });
  } catch (error) {
    console.error("Test email error:", ((_e = error == null ? void 0 : error.response) == null ? void 0 : _e.body) || error);
    return c.json({
      success: false,
      error: ((_i = (_h = (_g = (_f = error == null ? void 0 : error.response) == null ? void 0 : _f.body) == null ? void 0 : _g.errors) == null ? void 0 : _h[0]) == null ? void 0 : _i.message) || error.message || "Failed to send test email"
    }, 500);
  }
});
email.post("/improve", async (c) => {
  var _a, _b;
  try {
    const { content, instruction } = await c.req.json();
    if (!content) {
      return c.json({ success: false, error: "Content is required" }, 400);
    }
    const OpenAI2 = (await import("openai")).default;
    const openai2 = new OpenAI2({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL
    });
    const systemPrompt = `You are a professional email writing assistant for a university professor teaching "Applications of Advanced Derivatives and AI in Finance" at CityU MBA program. 
Your job is to improve the email content provided by the professor.
- Make the tone professional but warm and approachable
- Keep the message clear and concise
- Use proper HTML formatting (paragraphs, bold, lists where appropriate)
- Maintain any specific details (dates, assignment names, etc.) from the original
- Do NOT add a subject line — only return the email body HTML
- Do NOT wrap in <html>, <head>, or <body> tags — just the inner content
${instruction ? `Additional instruction from professor: ${instruction}` : ""}`;
    const response = await openai2.chat.completions.create({
      model: process.env.AI_INTEGRATIONS_OPENAI_MODEL_ID || "gpt-4.1-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Please improve this email content:

${content}` }
      ],
      temperature: 0.7,
      max_tokens: 2e3
    });
    const improved = ((_b = (_a = response.choices[0]) == null ? void 0 : _a.message) == null ? void 0 : _b.content) || content;
    return c.json({
      success: true,
      data: { improved }
    });
  } catch (error) {
    console.error("AI improve error:", error);
    return c.json({ success: false, error: error.message || "AI improvement failed" }, 500);
  }
});
email.get("/templates", async (c) => {
  try {
    const templates = await query(
      "SELECT id, name, subject, body_html, created_at, updated_at FROM email_templates ORDER BY updated_at DESC"
    );
    return c.json({ success: true, data: templates });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
email.post("/templates", async (c) => {
  try {
    const user = c.get("user");
    const { name, subject, body_html } = await c.req.json();
    if (!name || !subject || !body_html) {
      return c.json({ success: false, error: "Name, subject, and body are required" }, 400);
    }
    const result = await execute(
      "INSERT INTO email_templates (name, subject, body_html, created_by) VALUES ($1, $2, $3, $4)",
      [name, subject, body_html, user.userId]
    );
    return c.json({ success: true, data: { id: result.insertedId }, message: "Template saved" });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
email.put("/templates/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const { name, subject, body_html } = await c.req.json();
    await execute(
      "UPDATE email_templates SET name = COALESCE($1, name), subject = COALESCE($2, subject), body_html = COALESCE($3, body_html), updated_at = CURRENT_TIMESTAMP WHERE id = $4",
      [name, subject, body_html, id]
    );
    return c.json({ success: true, message: "Template updated" });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
email.delete("/templates/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    await execute("DELETE FROM email_templates WHERE id = $1", [id]);
    return c.json({ success: true, message: "Template deleted" });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
const app = new Hono();
app.use("/api/*", cors());
app.route("/api/auth", auth);
app.route("/api/lessons", lessons);
app.route("/api/dashboard", dashboard);
app.route("/api/admin", admin);
app.route("/api/admin/files", files);
app.route("/api/files", download);
app.route("/api/attendance", app$2);
app.route("/api/assignments", app$1);
app.route("/api/qa", qa);
app.route("/api/admin/email", email);
app.get("/api/users/:id/photo", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    const tokenParam = c.req.query("token");
    const token = (authHeader == null ? void 0 : authHeader.replace("Bearer ", "")) || tokenParam;
    if (!token) {
      return c.text("Unauthorized", 401);
    }
    const { verifyToken: verifyToken2 } = await Promise.resolve().then(() => auth$1);
    const payload = await verifyToken2(token);
    if (!payload) {
      return c.text("Unauthorized", 401);
    }
    const userId = parseInt(c.req.param("id"));
    const user = await queryOne(
      "SELECT photo_data, photo_mime FROM users WHERE id = $1 AND photo_data IS NOT NULL",
      [userId]
    );
    if (!user || !user.photo_data) {
      return c.text("No photo", 404);
    }
    const photoBuffer = Buffer.isBuffer(user.photo_data) ? user.photo_data : Buffer.from(user.photo_data);
    c.header("Content-Type", user.photo_mime || "image/jpeg");
    c.header("Cache-Control", "private, max-age=3600");
    return c.body(photoBuffer);
  } catch (error) {
    return c.text("Error", 500);
  }
});
app.get("/api/health", (c) => {
  return c.json({
    success: true,
    message: "Finance Course LMS API is running",
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.get("/admin", (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Admin Panel - Finance Course LMS</title>
        <script src="https://cdn.tailwindcss.com"><\/script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <link href="/static/lesson-viewer.css" rel="stylesheet">
        <script src="https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js"><\/script>
        <script src="https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js"><\/script>
        <style>
          .tab-active { border-bottom: 2px solid #4f46e5; color: #4f46e5; }
          .modal { display: none; }
          .modal.active { display: flex; }
        </style>
    </head>
    <body class="bg-gray-50">
        <nav class="bg-indigo-600 text-white shadow-lg">
            <div class="max-w-7xl mx-auto px-4 py-4">
                <div class="flex justify-between items-center">
                    <div class="flex items-center space-x-4">
                        <i class="fas fa-cog text-2xl"></i>
                        <h1 class="text-xl font-bold">Professor Admin Panel</h1>
                    </div>
                    <div class="flex items-center space-x-6">
                        <div id="admin-notification-bell" class="relative cursor-pointer" onclick="toggleAdminNotificationDropdown()">
                            <i class="fas fa-bell text-white text-xl hover:text-indigo-200 transition"></i>
                            <span id="admin-notification-badge" class="hidden absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold"></span>
                            <div id="admin-notification-dropdown" class="hidden absolute right-0 top-10 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-96 overflow-y-auto">
                                <div class="p-3 border-b flex justify-between items-center">
                                    <h3 class="font-semibold text-gray-800">Notifications</h3>
                                    <button onclick="event.stopPropagation(); markAllAdminNotificationsRead()" class="text-xs text-indigo-600 hover:text-indigo-800">Mark all read</button>
                                </div>
                                <div id="admin-notification-list" class="divide-y">
                                    <div class="p-4 text-center text-gray-500 text-sm">Loading...</div>
                                </div>
                            </div>
                        </div>
                        <a href="/" class="hover:text-indigo-200" onclick="localStorage.setItem('viewAsStudent','1')"><i class="fas fa-user-graduate mr-1"></i>View as Student</a>
                        <a href="/" class="hover:text-indigo-200"><i class="fas fa-home mr-1"></i>Dashboard</a>
                        <button id="admin-logout-btn" class="hover:text-red-200">
                            <i class="fas fa-sign-out-alt mr-1"></i>Logout
                        </button>
                    </div>
                </div>
            </div>
        </nav>
        
        <div class="max-w-7xl mx-auto px-4 py-8">
            <div class="bg-white rounded-lg shadow mb-6">
                <div class="flex border-b">
                    <button class="tab-btn flex-1 py-4 font-semibold tab-active" data-tab="lessons">
                        <i class="fas fa-book mr-2"></i>Lessons
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="assignments">
                        <i class="fas fa-clipboard-list mr-2"></i>Assignments
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="students">
                        <i class="fas fa-users mr-2"></i>Students
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="cohorts">
                        <i class="fas fa-calendar-alt mr-2"></i>Cohorts
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="attendance">
                        <i class="fas fa-clipboard-check mr-2"></i>Attendance
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="qa">
                        <i class="fas fa-question-circle mr-2"></i>Q&A
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="announcements">
                        <i class="fas fa-bullhorn mr-2"></i>Announcements
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="materials">
                        <i class="fas fa-file-download mr-2"></i>Materials
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="email">
                        <i class="fas fa-envelope mr-2"></i>Email
                    </button>
                </div>
            </div>
            
            <div id="lessons-panel" class="tab-content"></div>
            <div id="assignments-panel" class="tab-content hidden"></div>
            <div id="students-panel" class="tab-content hidden"></div>
            <div id="cohorts-panel" class="tab-content hidden"></div>
            <div id="attendance-panel" class="tab-content hidden"></div>
            <div id="qa-panel" class="tab-content hidden"></div>
            <div id="announcements-panel" class="tab-content hidden"></div>
            <div id="materials-panel" class="tab-content hidden"></div>
            <div id="email-panel" class="tab-content hidden"></div>
        </div>
        
        <div id="lesson-modal" class="modal fixed inset-0 bg-black bg-opacity-50 items-center justify-center z-50">
            <div class="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold" id="lesson-modal-title">Add/Edit Lesson</h2>
                    <button onclick="closeModal('lesson-modal')" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                <form id="lesson-form"></form>
            </div>
        </div>
        
        <div id="assignment-modal" class="modal fixed inset-0 bg-black bg-opacity-50 items-center justify-center z-50">
            <div class="bg-white rounded-lg p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold" id="assignment-modal-title">Add/Edit Assignment</h2>
                    <button onclick="closeModal('assignment-modal')" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                <form id="assignment-form"></form>
            </div>
        </div>
        
        <div id="student-modal" class="modal fixed inset-0 bg-black bg-opacity-50 items-center justify-center z-50">
            <div class="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold" id="student-modal-title">Add/Edit Student</h2>
                    <button onclick="closeModal('student-modal')" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                <form id="student-form"></form>
            </div>
        </div>
        
        <div id="announcement-modal" class="modal fixed inset-0 bg-black bg-opacity-50 items-center justify-center z-50">
            <div class="bg-white rounded-lg p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold" id="announcement-modal-title">Add/Edit Announcement</h2>
                    <button onclick="closeModal('announcement-modal')" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                <form id="announcement-form"></form>
            </div>
        </div>
        
        <div id="question-modal" class="modal fixed inset-0 bg-black bg-opacity-50 items-center justify-center z-50">
            <div class="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold" id="question-modal-title">Question Details</h2>
                    <button onclick="closeModal('question-modal')" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                <div id="question-details"></div>
            </div>
        </div>

        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"><\/script>
        <script src="/static/admin.js"><\/script>
    </body>
    </html>
  `);
});
app.get("/", (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Finance Course LMS - Advanced Derivatives & AI</title>
        <script src="https://cdn.tailwindcss.com"><\/script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <link href="/static/lesson-viewer.css" rel="stylesheet">
        <script src="https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js"><\/script>
        <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"><\/script>
        <style>
          .gradient-bg {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }
          .card-hover {
            transition: transform 0.3s ease, box-shadow 0.3s ease;
          }
          .card-hover:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 30px rgba(0,0,0,0.15);
          }
        </style>
    </head>
    <body class="bg-gray-50">
        <div id="app">
            <div id="login-screen" class="min-h-screen gradient-bg flex items-center justify-center p-4">
                <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
                    <div class="text-center mb-8">
                        <i class="fas fa-graduation-cap text-5xl text-indigo-600 mb-4"></i>
                        <h1 class="text-3xl font-bold text-gray-800 mb-2">Finance Course LMS</h1>
                        <p class="text-gray-600">Advanced Derivatives & AI in Finance</p>
                        <p class="text-sm text-gray-500 mt-1">CityU MBA Program</p>
                    </div>
                    
                    <div class="mb-6">
                        <div class="flex border-b border-gray-200">
                            <button id="login-tab" class="flex-1 py-3 text-center font-semibold text-indigo-600 border-b-2 border-indigo-600">
                                Login
                            </button>
                            <button id="register-tab" class="flex-1 py-3 text-center font-semibold text-gray-500">
                                Register
                            </button>
                        </div>
                    </div>
                    
                    <form id="login-form" class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                <i class="fas fa-envelope mr-2"></i>Email
                            </label>
                            <input type="email" id="login-email" required 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                   placeholder="your.email@cityu.edu.hk">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                <i class="fas fa-lock mr-2"></i>Password
                            </label>
                            <input type="password" id="login-password" required 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                   placeholder="Enter your password">
                        </div>
                        <div id="login-error" class="hidden text-red-600 text-sm"></div>
                        <button type="submit" class="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition">
                            <i class="fas fa-sign-in-alt mr-2"></i>Login
                        </button>
                    </form>
                    
                    <form id="register-form" class="space-y-4 hidden">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                            <input type="text" id="register-name" required 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                   placeholder="John Doe">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Student ID (Optional)</label>
                            <input type="text" id="register-student-id" 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                   placeholder="S001">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                            <input type="email" id="register-email" required 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                   placeholder="your.email@cityu.edu.hk">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
                            <input type="password" id="register-password" required 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                   placeholder="Create a password">
                        </div>
                        <div id="register-error" class="hidden text-red-600 text-sm"></div>
                        <button type="submit" class="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition">
                            <i class="fas fa-user-plus mr-2"></i>Register
                        </button>
                    </form>
                    
                </div>
            </div>
            
            <div id="dashboard-screen" class="hidden">
                <nav class="bg-white shadow-md">
                    <div class="max-w-7xl mx-auto px-4 py-4">
                        <div class="flex justify-between items-center">
                            <div class="flex items-center space-x-4">
                                <i class="fas fa-graduation-cap text-2xl text-indigo-600"></i>
                                <h1 class="text-xl font-bold text-gray-800">Finance Course LMS</h1>
                            </div>
                            <div class="flex items-center space-x-6">
                                <div id="notification-bell-container" class="relative cursor-pointer" onclick="toggleNotificationDropdown()">
                                    <i class="fas fa-bell text-gray-600 text-xl hover:text-indigo-600 transition"></i>
                                    <span id="notification-badge" class="hidden absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold"></span>
                                    <div id="notification-dropdown" class="hidden absolute right-0 top-10 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-96 overflow-y-auto">
                                        <div class="p-3 border-b flex justify-between items-center">
                                            <h3 class="font-semibold text-gray-800">Notifications</h3>
                                            <button onclick="event.stopPropagation(); markAllNotificationsRead()" class="text-xs text-indigo-600 hover:text-indigo-800">Mark all read</button>
                                        </div>
                                        <div id="notification-list" class="divide-y">
                                            <div class="p-4 text-center text-gray-500 text-sm">Loading...</div>
                                        </div>
                                    </div>
                                </div>
                                <span id="user-name" class="text-gray-700"></span>
                                <button id="logout-btn" class="text-red-600 hover:text-red-800">
                                    <i class="fas fa-sign-out-alt mr-1"></i>Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </nav>
                
                <div class="max-w-7xl mx-auto px-4 py-8">
                    <div id="dashboard-content">
                        <div class="text-center py-12">
                            <i class="fas fa-spinner fa-spin text-4xl text-indigo-600"></i>
                            <p class="mt-4 text-gray-600">Loading dashboard...</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"><\/script>
        <script src="/static/app.js"><\/script>
    </body>
    </html>
  `);
});
app.get("/checkin", (c) => {
  const code = c.req.query("code");
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Check-in - Finance Course LMS</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: linear-gradient(135deg, #6366f1, #9333ea); min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 16px; }
          .card { background: #fff; border-radius: 16px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); padding: 32px; width: 100%; max-width: 400px; }
          .header { text-align: center; margin-bottom: 24px; }
          .header .icon { font-size: 48px; margin-bottom: 12px; }
          .header h1 { font-size: 24px; font-weight: 700; color: #1f2937; margin-bottom: 4px; }
          .header p { color: #6b7280; font-size: 14px; }
          .code-box { background: #eef2ff; border-radius: 8px; padding: 16px; text-align: center; margin-bottom: 20px; }
          .code-box .label { font-size: 13px; color: #6b7280; margin-bottom: 4px; }
          .code-box .code { font-size: 28px; font-weight: 700; color: #4f46e5; letter-spacing: 2px; }
          .form-group { margin-bottom: 16px; }
          .form-group label { display: block; font-size: 14px; font-weight: 500; color: #374151; margin-bottom: 6px; }
          .form-group input { width: 100%; padding: 12px 16px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 16px; outline: none; transition: border-color 0.2s; }
          .form-group input:focus { border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }
          .btn { width: 100%; padding: 14px; background: #4f46e5; color: #fff; border: none; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer; transition: background 0.2s; }
          .btn:hover { background: #4338ca; }
          .btn:disabled { background: #9ca3af; cursor: not-allowed; }
          .back-link { display: block; text-align: center; margin-top: 20px; color: #4f46e5; text-decoration: none; font-size: 14px; }
          .back-link:hover { color: #4338ca; }
          .msg { padding: 14px; border-radius: 8px; margin-bottom: 16px; display: flex; align-items: center; gap: 12px; }
          .msg.success { background: #f0fdf4; border: 1px solid #bbf7d0; color: #15803d; }
          .msg.error { background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c; }
          .msg .msg-icon { font-size: 24px; flex-shrink: 0; }
          .msg .msg-text p { margin: 0; }
          .msg .msg-text .title { font-weight: 600; }
          .msg .msg-text .detail { font-size: 13px; margin-top: 2px; }
          .hidden { display: none; }
          .spinner { display: inline-block; width: 18px; height: 18px; border: 2px solid #fff; border-top-color: transparent; border-radius: 50%; animation: spin 0.6s linear infinite; vertical-align: middle; margin-right: 8px; }
          @keyframes spin { to { transform: rotate(360deg); } }
        </style>
    </head>
    <body>
        <div class="card">
            <div class="header">
                <div class="icon">📋</div>
                <h1>Attendance Check-in</h1>
                <p>Finance Course LMS</p>
            </div>
            
            ${code ? `
            <div class="code-box">
                <div class="label">Session Code</div>
                <div class="code">${code}</div>
            </div>
            ` : ""}
            
            <div id="message" class="hidden"></div>
            
            <form id="login-checkin-form">
                <div class="form-group">
                    <label for="checkin-email">Email</label>
                    <input type="email" id="checkin-email" required autocomplete="email" placeholder="your.email@cityu.edu.hk">
                </div>
                <div class="form-group">
                    <label for="checkin-password">Password</label>
                    <input type="password" id="checkin-password" required autocomplete="current-password" placeholder="Your password">
                </div>
                <button type="submit" class="btn" id="submit-btn">✓ Check In</button>
            </form>
            
            <a href="/" class="back-link">← Back to Dashboard</a>
        </div>

        <script>
          var code = '${code || ""}';
          var form = document.getElementById('login-checkin-form');
          var messageDiv = document.getElementById('message');
          var submitBtn = document.getElementById('submit-btn');
          
          form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            var email = document.getElementById('checkin-email').value;
            var password = document.getElementById('checkin-password').value;
            
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner"></span>Checking in...';
            
            var xhr1 = new XMLHttpRequest();
            xhr1.open('POST', '/api/auth/login');
            xhr1.setRequestHeader('Content-Type', 'application/json');
            xhr1.onload = function() {
              try {
                var loginData = JSON.parse(xhr1.responseText);
                if (!loginData.success) {
                  showMsg('error', 'Login Failed', loginData.error || 'Invalid credentials');
                  resetBtn();
                  return;
                }
                
                var token = loginData.data.token;
                
                var xhr2 = new XMLHttpRequest();
                xhr2.open('POST', '/api/attendance/checkin');
                xhr2.setRequestHeader('Content-Type', 'application/json');
                xhr2.setRequestHeader('Authorization', 'Bearer ' + token);
                xhr2.onload = function() {
                  try {
                    var checkinData = JSON.parse(xhr2.responseText);
                    if (checkinData.success) {
                      showMsg('success', 'Check-in Successful!', 'Your attendance has been recorded.');
                      form.style.display = 'none';
                      setTimeout(function() { window.location.href = '/'; }, 3000);
                    } else {
                      showMsg('error', 'Check-in Failed', checkinData.error || 'Unknown error');
                      resetBtn();
                    }
                  } catch(err) {
                    showMsg('error', 'Check-in Failed', 'Server error');
                    resetBtn();
                  }
                };
                xhr2.onerror = function() {
                  showMsg('error', 'Network Error', 'Could not connect to server');
                  resetBtn();
                };
                xhr2.send(JSON.stringify({ sessionCode: code }));
                
              } catch(err) {
                showMsg('error', 'Error', 'Server error');
                resetBtn();
              }
            };
            xhr1.onerror = function() {
              showMsg('error', 'Network Error', 'Could not connect to server');
              resetBtn();
            };
            xhr1.send(JSON.stringify({ email: email, password: password }));
          });
          
          function showMsg(type, title, detail) {
            messageDiv.className = 'msg ' + type;
            messageDiv.innerHTML = '<div class="msg-icon">' + (type === 'success' ? '✅' : '❌') + '</div><div class="msg-text"><p class="title">' + title + '</p><p class="detail">' + detail + '</p></div>';
          }
          
          function resetBtn() {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '✓ Check In';
          }
        <\/script>
    </body>
    </html>
  `);
});
app.use("/static/*", serveStatic({ root: "./dist" }));
const port = parseInt(process.env.PORT || "5000", 10);
serve({
  fetch: app.fetch,
  port,
  hostname: "0.0.0.0"
}, (info) => {
  console.log(`Server running on http://${info.address}:${info.port}`);
});
