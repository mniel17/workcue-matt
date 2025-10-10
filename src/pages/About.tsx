export function About() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">About WorkCue</h1>
          
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Why this matters</h2>
            <p className="text-gray-700 mb-4">
              Being a nursing student means wearing more than one hat. You're learning to step into a professional role that requires focus, empathy, and composure — while still balancing school, family, and personal life. That constant switching is hard, and if you don't manage it well, stress and burnout can build up fast.
            </p>
            <p className="text-gray-700 mb-4">
              Research shows that short, intentional transitions — what we call micro-transitions — make a big difference. Taking even 30 to 90 seconds to pause, reset, and set your intention helps you:
            </p>
            <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
              <li>Start your shift feeling prepared and focused</li>
              <li>End your shift by leaving stress behind</li>
              <li>Protect your personal time and relationships</li>
              <li>Build habits that support long-term well-being and resilience</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">How WorkCue helps</h2>
            <p className="text-gray-700 mb-4">
              WorkCue gives you simple, guided transitions to switch in and out of "nurse mode."
            </p>
            <div className="mb-4">
              <p className="text-gray-700 mb-2">
                <strong>Enter Transition</strong> helps you get centered and ready before clinicals, labs, or exams.
              </p>
              <p className="text-gray-700">
                <strong>Exit Transition</strong> helps you decompress and transition back into your personal life.
              </p>
            </div>
            <p className="text-gray-700 mb-4">Each ritual is:</p>
            <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
              <li><strong>Short:</strong> Most take less than two minutes.</li>
              <li><strong>Intentional:</strong> Breathing, affirmations, or small actions proven to reset your mindset.</li>
              <li><strong>Customizable:</strong> Use our default rituals or create your own.</li>
            </ul>
            <p className="text-gray-700">
              Think of WorkCue as a light switch for your roles. Instead of carrying the weight of nursing into every moment, you decide when to step in — and when to step out.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Our mission</h2>
            <p className="text-gray-700">
              WorkCue was built on nursing research that highlights the importance of role transitions for both professional development and personal well-being. We're here to turn those findings into practical tools you can use every day.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
