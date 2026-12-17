const Ticket = require('../models/Ticket');

const allowedFields = [
    'title', 'description', 'category', 'priority', 'status'
];

function validInput(body) {
    return body &&
        typeof body === 'object' &&
        !Array.isArray(body) &&
        Object.keys(body).length > 0 &&
        Object.keys(body).every(
            key => allowedFields.includes(key) &&
            typeof body[key] === 'string'
        );
}

exports.createTicket = async (req, res, next) => {
    try {
        if (!validInput(req.body)) {
            return res.status(400).json({
                message: 'Invalid ticket data'
            });
        }

        const ticket = await Ticket.create(req.body);
        res.status(201).json(ticket);
    } catch (error) {
        next(error);
    }
};

exports.getTickets = async (req, res, next) => {
    try {
        const tickets = await Ticket.find()
            .sort({ createdAt: -1 });

        res.status(200).json(tickets);
    } catch (error) {
        next(error);
    }
};

exports.getTicket = async (req, res, next) => {
    try {
        const ticket = await Ticket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({
                message: 'Ticket not found'
            });
        }

        res.status(200).json(ticket);
    } catch (error) {
        next(error);
    }
};

exports.updateTicket = async (req, res, next) => {
    try {
        if (!validInput(req.body)) {
            return res.status(400).json({
                message: 'Invalid ticket data'
            });
        }

        const ticket = await Ticket.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { returnDocument: 'after', runValidators: true }
        );

        if (!ticket) {
            return res.status(404).json({
                message: 'Ticket not found'
            });
        }

        res.status(200).json(ticket);
    } catch (error) {
        next(error);
    }
};

exports.deleteTicket = async (req, res, next) => {
    try {
        const ticket = await Ticket.findByIdAndDelete(
            req.params.id
        );

        if (!ticket) {
            return res.status(404).json({
                message: 'Ticket not found'
            });
        }

        res.status(200).json({
            message: 'Ticket deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};