package com.rocketmotordesign.config;

import org.springframework.security.authorization.AuthorizationDecision;
import org.springframework.security.web.util.matcher.IpAddressMatcher;
import com.rocketmotordesign.security.jwt.AuthEntryPointJwt;
import com.rocketmotordesign.security.jwt.AuthTokenFilter;
import com.rocketmotordesign.security.services.UserDetailsServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.security.autoconfigure.actuate.web.servlet.EndpointRequest;
import org.springframework.boot.actuate.info.InfoEndpoint;
import org.springframework.boot.micrometer.metrics.autoconfigure.export.prometheus.PrometheusScrapeEndpoint;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.data.repository.query.SecurityEvaluationContextExtension;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import static java.util.Arrays.asList;

@Configuration
@EnableWebSecurity
//TODO: peut déconner
@EnableMethodSecurity(
//         securedEnabled = true,
//         jsr250Enabled = true,
        prePostEnabled = true)
public class SecurityConfig {

    @Value("${cors.allowed.domains}")
    private String[] allowedCORSDomains;

    @Value("${management.prometheus.allowed-network:172.16.0.0/12}")
    private String prometheusAllowedNetwork;

    @Autowired
    UserDetailsServiceImpl userDetailsService;

    @Autowired
    private AuthEntryPointJwt unauthorizedHandler;

    @Bean
    public AuthTokenFilter authenticationJwtTokenFilter() {
        return new AuthTokenFilter();
    }

    @Bean
    public SecurityEvaluationContextExtension securityEvaluationContextExtension() {
        return new SecurityEvaluationContextExtension();
    }

//    @Override
//    public void configure(AuthenticationManagerBuilder authenticationManagerBuilder) throws Exception {
//        authenticationManagerBuilder.userDetailsService(userDetailsService).passwordEncoder(passwordEncoder());
//    }

    @Bean
//    public AuthenticationManager authenticationManager(HttpSecurity http, BCryptPasswordEncoder bCryptPasswordEncoder, UserDetailService userDetailService)
    public AuthenticationManager authenticationManager() {
        DaoAuthenticationProvider authenticationProvider = new DaoAuthenticationProvider(userDetailsService);
        authenticationProvider.setPasswordEncoder(passwordEncoder());
        return new ProviderManager(authenticationProvider);
    }
//    @Bean
//    @Override
//    public AuthenticationManager authenticationManagerBean() throws Exception {
//        return super.authenticationManagerBean();
//    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> {})
                .exceptionHandling(exceptions -> exceptions.authenticationEntryPoint(unauthorizedHandler))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(authorize -> authorize
                        .requestMatchers("/auth/**", "/stripe/events", "/donations").permitAll()
                        .requestMatchers(EndpointRequest.to(InfoEndpoint.class)).permitAll()
                        // metrics: only for Prometheus, on the Docker network of the server; the requests coming
                        // through the Apache proxy come from localhost and are refused
                        .requestMatchers(EndpointRequest.to(PrometheusScrapeEndpoint.class))
                        .access((authentication, context) -> new AuthorizationDecision(
                                new IpAddressMatcher(prometheusAllowedNetwork).matches(context.getRequest())))
                        .anyRequest().authenticated())
                .csrf(AbstractHttpConfigurer::disable);

        http.addFilterBefore(authenticationJwtTokenFilter(), UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(asList(allowedCORSDomains));
        configuration.setAllowedMethods(asList("*"));
        configuration.setAllowedHeaders(asList("*"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/auth/signin", configuration);
        source.registerCorsConfiguration("/auth/signup", configuration);
        source.registerCorsConfiguration("/auth/reset-password", configuration);
        source.registerCorsConfiguration("/auth/reset-password/*", configuration);
        source.registerCorsConfiguration("/auth/validate/*", configuration);
        source.registerCorsConfiguration("/auth/resent-activation/*", configuration);

        source.registerCorsConfiguration("/compute", configuration);
        source.registerCorsConfiguration("/compute/cslot", configuration);
        source.registerCorsConfiguration("/compute/endburner", configuration);
        source.registerCorsConfiguration("/compute/finocyl", configuration);
        source.registerCorsConfiguration("/compute/moonburner", configuration);
        source.registerCorsConfiguration("/compute/rodtube", configuration);
        source.registerCorsConfiguration("/compute/star", configuration);
        source.registerCorsConfiguration("/export/rasp", configuration);
        source.registerCorsConfiguration("/rocket/compute", configuration);
        source.registerCorsConfiguration("/rockets", configuration);
        source.registerCorsConfiguration("/rockets/*", configuration);

        source.registerCorsConfiguration("/propellants", configuration);
        source.registerCorsConfiguration("/propellants/*", configuration);
        source.registerCorsConfiguration("/motors", configuration);
        source.registerCorsConfiguration("/motors/*", configuration);

        source.registerCorsConfiguration("/donations", configuration);
        return source;
    }
}
