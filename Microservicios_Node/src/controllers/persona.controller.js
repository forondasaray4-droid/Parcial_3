const { sql } = require("../config/db");

const normalizePersona = (row) => ({
  Id:            row.Id            ?? row.id            ?? row.ID,
  Nombre:        row.Nombre        ?? row.nombre        ?? row.NOMBRE ?? null,
  Edad:          row.Edad          ?? row.edad          ?? row.EDAD   ?? null,
  Discriminator: row.Discriminator ?? row.discriminator ?? null,
  Matricula:     row.Matricula     ?? row.matricula     ?? null,
  // Ciudad: campo nuevo agregado para almacenar la ciudad de la persona
  // Se normalizan las tres variantes de capitalizacion que puede retornar SQL Server
  Ciudad:        row.Ciudad        ?? row.ciudad        ?? row.CIUDAD ?? null,
});

const getPersonas = async (req, res) => {
  try {
    console.log('obtener personas');
    const result = await sql.query("SELECT * FROM Personas");
    res.json(result.recordset.map(normalizePersona));
  } catch (error) {
    res.status(500).json(error);
  }
};

const createPersona = async (req, res) => {
  const payload = req.body || {};
  const fields = Object.keys(payload).filter((key) => key.toLowerCase() !== "id");

  if (fields.length === 0) {
    return res.status(400).json({ message: "Se requiere al menos un campo para crear la persona." });
  }

  try {
    const request = new sql.Request();
    const columns = fields.join(", ");
    const params  = fields.map((_, i) => `@p${i}`).join(", ");

    fields.forEach((field, i) => {
      const value = payload[field];
      const parsed = Number(value);
      request.input(`p${i}`, isNaN(parsed) ? value : parsed);
    });

    const result = await request.query(
      `INSERT INTO Personas (${columns}) VALUES (${params}); SELECT SCOPE_IDENTITY() AS Id;`
    );

    res.status(201).json({ Id: result.recordset[0].Id });
  } catch (error) {
    console.log('ERROR CREATE:', error);
    res.status(500).json(error);
  }
};

const updatePersona = async (req, res) => {
  const id      = parseInt(req.params.id, 10);
  const payload = req.body || {};
  const fields  = Object.keys(payload).filter((key) => key.toLowerCase() !== "id");

  if (Number.isNaN(id) || fields.length === 0) {
    return res.status(400).json({ message: "ID válido y datos de actualización son requeridos." });
  }

  try {
    const request = new sql.Request();
    request.input("id", sql.Int, id);

    const setClause = fields
      .map((field, i) => {
        const value = payload[field];
        const parsed = Number(value);
        request.input(`p${i}`, isNaN(parsed) ? value : parsed);
        return `${field} = @p${i}`;
      })
      .join(", ");

    await request.query(`UPDATE Personas SET ${setClause} WHERE Id = @id`);
    res.json({ Id: id });
  } catch (error) {
    console.log('ERROR UPDATE:', error);
    res.status(500).json(error);
  }
};

const deletePersona = async (req, res) => {
  const id = parseInt(req.params.id, 10);

  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "ID válido es requerido." });
  }

  try {
    await new sql.Request()
      .input("id", sql.Int, id)
      .query("DELETE FROM Personas WHERE Id = @id");

    res.status(204).end();
  } catch (error) {
    console.log('ERROR DELETE:', error);
    res.status(500).json(error);
  }
};

module.exports = {
  getPersonas,
  createPersona,
  updatePersona,
  deletePersona,
};
