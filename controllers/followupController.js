const db = require('../config/db');

exports.showForm = (req, res) => {
  const enquiryId = req.params.id;

  res.render('followups/add-followup', {
    enquiryId,
  });
};

exports.addFollowup = (req, res) => {
  const enquiryId = req.params.id;
  const { followup_date, message } = req.body;

  const sql = `
INSERT INTO followups (enquiry_id, followup_date, message)
VALUES (?,?,?)
`;

  db.query(sql, [enquiryId, followup_date, message], (err) => {
    if (err) throw err;

    res.json({ success: true });
  });
};

exports.listFollowups = (req, res) => {
  const enquiryId = req.params.id;

  const sql = `
  SELECT *
  FROM followups
  WHERE enquiry_id = ?
  ORDER BY followup_date DESC
  `;

  db.query(sql, [enquiryId], (err, results) => {
    if (err) throw err;

    res.render('followups/followup-list', {
      followups: results,
    });
  });
};
