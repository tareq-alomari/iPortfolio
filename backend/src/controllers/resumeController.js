exports.getResume = async (req, res, next) => {
  try {
    res.redirect('https://docs.google.com/document/d/1B7vKfTemPJNC7PrUIvser40F0MpkC7J4L5-1lxfHG0c/export?format=pdf');
  } catch (err) {
    next(err);
  }
};
