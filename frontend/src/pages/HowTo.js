import React from 'react';
import { useParams, Link } from 'react-router-dom';

const HowTo = () => {
    const { petType } = useParams();

    const petData = {
        dog: {
            title: 'Ultimate Dog Care Guide',
            subtitle: 'Nurturing your loyal companion for a long, happy life.',
            videoUrl: 'https://www.youtube.com/embed/Tn3lZE0rRBs',
            color: '#fd7e14',
            bg: '#fff4e6',
            content: [
                {
                    title: 'Daily Nutrition',
                    text: 'Feed a high-quality, balanced diet twice daily. Ensure clean, fresh water is always available. Avoid human foods like chocolate, onions, and grapes which are toxic.'
                },
                {
                    title: 'Physical & Mental Exercise',
                    text: 'Dogs need at least 30-60 minutes of exercise daily. Interactive play, walks, and puzzle toys help prevent boredom and destructive behavior.'
                },
                {
                    title: 'Regular Grooming',
                    text: 'Brush their coat regularly to reduce shedding. Brush teeth weekly and keep nails trimmed to prevent discomfort.'
                },
                {
                    title: 'Routine Health Checks',
                    text: 'Schedule annual veterinary exams. Keep up with vaccinations, heartworm prevention, and flea/tick treatments.'
                }
            ]
        },
        cat: {
            title: 'Expert Cat Care Guide',
            subtitle: 'Understanding the needs of your curious and graceful feline.',
            videoUrl: 'https://www.youtube.com/embed/zPOAaDUzVDY',
            color: '#4facfe',
            bg: '#e7f5ff',
            content: [
                {
                    title: 'Indoor Safety',
                    text: 'Keep cats indoors to protect them from traffic, predators, and diseases. Provide window perches and cat trees for vertical exploration.'
                },
                {
                    title: 'Litter Box Hygiene',
                    text: 'Keep the litter box clean. Cats are very private and sensitive to smells. Ideally, have one box per cat plus one extra.'
                },
                {
                    title: 'Scratching & Enrichment',
                    text: 'Provide scratching posts to satisfy their natural instincts. Rotate toys and use catnip or silvervine for added stimulation.'
                },
                {
                    title: 'Hydration & Diet',
                    text: 'Many cats prefer wet food to help with hydration. Consider a pet fountain as cats are naturally attracted to running water.'
                }
            ]
        },
        bird: {
            title: 'Comprehensive Bird Care',
            subtitle: 'Brightening your home with song and vibrant feathers.',
            videoUrl: 'https://www.youtube.com/embed/H0UjkPr4u8w',
            color: '#40c057',
            bg: '#ebfbee',
            content: [
                {
                    title: 'Social Interaction',
                    text: 'Birds are highly social creatures. Spend time talking, singing, and interacting with your bird outside of the cage daily.'
                },
                {
                    title: 'Cage Environment',
                    text: 'Choose the largest cage possible. Provide a variety of perches (different textures and diameters) to prevent foot problems.'
                },
                {
                    title: 'Balanced Diet',
                    text: 'Do not rely solely on seeds. Offer high-quality pellets, fresh vegetables, and occasional fruits. Avoid avocado and caffeine.'
                },
                {
                    title: 'Safe Flight Time',
                    text: 'Allow regular out-of-cage time in a bird-proofed room with closed windows and covered mirrors.'
                }
            ]
        },
        fish: {
            title: 'Successful Fish Keeping',
            subtitle: 'Creating a thriving underwater ecosystem in your home.',
            videoUrl: 'https://www.youtube.com/embed/FxlqWO_trOE',
            color: '#7950f2',
            bg: '#f3f0ff',
            content: [
                {
                    title: 'The Nitrogen Cycle',
                    text: 'Understand the nitrogen cycle before adding fish. Essential bacteria must build up to process fish waste and prevent ammonia spikes.'
                },
                {
                    title: 'Water Quality',
                    text: 'Perform 20-30% water changes weekly. Use a water conditioner to remove chlorine and heavy metals from tap water.'
                },
                {
                    title: 'Proper Filtration',
                    text: 'Maintain a filter that is rated for a larger volume than your tank. Never wash filter media under tap water; use old tank water.'
                },
                {
                    title: 'Feeding Habits',
                    text: 'Feed only what they can eat in 2-3 minutes. Overfeeding is the most common cause of poor water quality and fish health issues.'
                }
            ]
        }
    };

    const activePet = petData[petType] || petData.dog;

    return (
        <div style={{ background: '#fff', minHeight: '100vh', fontFamily: "'Outfit', sans-serif" }}>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
        
        .hero-section {
          padding: 6rem 5% 4rem;
          background: ${activePet.bg};
          text-align: center;
          border-bottom-left-radius: 80px;
          border-bottom-right-radius: 80px;
        }
        .guide-container {
          max-width: 1200px;
          margin: -100px auto 100px;
          padding: 0 5%;
        }
        .video-box {
          border-radius: 35px;
          overflow: hidden;
          box-shadow: 0 40px 100px rgba(0,0,0,0.15);
          aspect-ratio: 16 / 9;
          background: #000;
          margin-bottom: 5rem;
          border: 1px solid rgba(255,255,255,0.1);
        }
        .content-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 2.5rem;
        }
        .care-card {
          padding: 3rem;
          background: #fdfdfd;
          border-radius: 40px;
          border: 1px solid #f1f2f6;
          transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        .care-card:hover {
          transform: translateY(-10px);
          border-color: ${activePet.color}33;
          box-shadow: 0 20px 40px rgba(0,0,0,0.03);
        }
        .tag {
          display: inline-block;
          padding: 8px 20px;
          border-radius: 50px;
          background: ${activePet.color};
          color: white;
          font-weight: 800;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 1.5rem;
        }
        .nav-links {
          display: flex;
          justify-content: center;
          gap: 2rem;
          margin-top: 3rem;
        }
        .pet-nav {
          text-decoration: none;
          color: #636e72;
          font-weight: 700;
          padding: 10px 20px;
          border-radius: 15px;
          transition: 0.3s;
        }
        .pet-nav:hover {
          color: ${activePet.color};
          background: ${activePet.bg};
        }
        .pet-nav.active {
          color: ${activePet.color};
          background: white;
          box-shadow: 0 4px 15px rgba(0,0,0,0.05);
        }
      `}</style>

            <section className="hero-section">
                <div className="tag">Pet Care Education</div>
                <h1 style={{ fontSize: '4.5rem', fontWeight: '900', color: '#1a1a1a', letterSpacing: '-2px', marginBottom: '1.5rem' }}>
                    {activePet.title}
                </h1>
                <p style={{ fontSize: '1.4rem', color: '#636e72', maxWidth: '700px', margin: '0 auto 4rem', lineHeight: '1.6' }}>
                    {activePet.subtitle}
                </p>

                <div className="nav-links">
                    {['dog', 'cat', 'bird', 'fish'].map(type => (
                        <Link
                            key={type}
                            to={`/how-to/${type}`}
                            className={`pet-nav ${petType === type || (!petType && type === 'dog') ? 'active' : ''}`}
                        >
                            {type.charAt(0).toUpperCase() + type.slice(1)}s
                        </Link>
                    ))}
                </div>
            </section>

            <div className="guide-container">
                <div className="video-box">
                    <iframe
                        width="100%"
                        height="100%"
                        src={activePet.videoUrl}
                        title="Care Tutorial"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>
                </div>

                <div className="content-grid">
                    {activePet.content.map((item, idx) => (
                        <div key={idx} className="care-card">
                            <div style={{
                                fontSize: '2.5rem',
                                marginBottom: '1.5rem',
                                color: activePet.color,
                                opacity: 0.15,
                                fontWeight: '900'
                            }}>0{idx + 1}</div>
                            <h3 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '1.2rem', color: '#111' }}>
                                {item.title}
                            </h3>
                            <p style={{ color: '#555', lineHeight: '1.8', fontSize: '1.05rem', margin: 0 }}>
                                {item.text}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            <footer style={{ padding: '8rem 5% 4rem', textAlign: 'center', background: '#fffcf5' }}>
                <h2 style={{ fontSize: '2.5rem', fontWeight: '900', marginBottom: '1.5rem' }}>Want more advice?</h2>
                <p style={{ color: '#636e72', marginBottom: '3rem' }}>Our pet specialists are available 24/7 to help you.</p>
                <Link to="/products" style={{
                    background: '#fd7e14',
                    color: 'white',
                    padding: '1.2rem 2.5rem',
                    borderRadius: '50px',
                    textDecoration: 'none',
                    fontWeight: '700',
                    boxShadow: '0 10px 20px rgba(253, 126, 20, 0.2)'
                }}>
                    Shop Care Products
                </Link>
            </footer>
        </div>
    );
};

export default HowTo;
